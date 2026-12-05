package arrow_relay_v2

import "testing"

const original = "9;0,9,18,19,20,11,2;10,1;3,4,5,14,23,22,21;24,15,6,7,8,17,26,35,34,33;25,16;27,36,45,46,47,38,29;28,37;30,31,40,49,48;32,41,50,51,52,43,44;54,55,56,57,66,65,64,63,72;58,59,60,69,78,77,76;53,62,71,80,79,70,61;67,68"
const edited = "9;0,9,18,19,20,11,2;10,1;3,4,5,14,23,22,21;24,15,6,7,8,17,26,35,34,33,42;25,16;27,36,45,46,47,38,29;28,37;30,31,40,49,48;32,41,50,51,52,43,44;54,55,56,57,66,65,64,63,72;58,59,60,69,78,77,76;53,62,71,80,79,70,61;67,68"
const order = "0,1,2,5,7,8,9,6,3,4,10,11,12"
const follow = "5,7,8,9,6,3,4,10,11,12"

func TestSaveRunAndFinish(cur realm, t *testing.T) {
	b := readBoard(original)
	s := replay(b, taps("2,2,0,1,2", len(b.paths)))
	if s.left != 10 || s.strikes != 2 {
		t.Fatal("snapshot did not keep exactly ten ribbons and two strikes")
	}
	id := PublishRun(cross(cur), original, "2,2,0,1,2")
	if !Finish(cross(cur), id, follow) {
		t.Fatal("finish did not verify")
	}
}
func TestTrap(cur realm, t *testing.T) {
	b := readBoard(original)
	after := readBoard(edited)
	if !eligibleTrap(b, after, taps(order, len(b.paths))) {
		t.Fatal("expected valid one-bend trap")
	}
	if eligibleTrap(b, b, taps(order, len(b.paths))) {
		t.Fatal("no-change trap accepted")
	}
	if PublishTrap(cross(cur), original, order, edited) == "" {
		t.Fatal("no trap id")
	}
}
func TestRejectAfterStrikeFour(t *testing.T) {
	b := readBoard(original)
	s, ok := replayChecked(b, taps("2,2,2,2,"+order, len(b.paths)))
	if ok || s.strikes != 4 || s.left != len(b.paths) {
		t.Fatal("strike four must end the run before later taps")
	}
}

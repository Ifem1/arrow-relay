const {test}=require("node:test"),a=require("node:assert/strict"),r=require("./core.js");
test("five distinct boards increase in size and each clears without losing a strike",()=>{
 a.deepEqual(r.levels.map(x=>x.n),[5,7,9,10,11]);
 let last=0;
 for(const b of r.levels){
  a.ok(b.paths.length>last);last=b.paths.length;
  const s=r.replay(b,r.solution(b));a.equal(s.left,0);a.equal(s.strikes,0);
  a.deepEqual(r.fromWire(r.wire(b)),b);
 }
});
test("a handoff replays exact clear list and two strikes, then accepts the real continuation",()=>{
 const b=r.levels[2],order=r.solution(b),inherited=[2,2,...order.slice(0,3)];
 const s=r.replay(r.fromWire(r.wire(b)),inherited);
 a.equal(s.strikes,2);a.equal(s.left,10);a.deepEqual(s.clean,order.slice(0,3));
 a.equal(r.replay(b,[...inherited,...order.slice(3)]).left,0);
 a.throws(()=>r.replay(b,[2,2,2,2,...order]));
});
test("a one-bend trap breaks the old order and admits a new solution",()=>{
 const b=r.levels[2],old=r.solution(b), edited=r.trap(b,old,3,-1);
 a.ok(edited);a.equal(edited.paths[3].length,b.paths[3].length+1);
 a.equal(edited.paths.filter((p,i)=>p.join()!==b.paths[i].join()).length,1);
 a.ok(r.replay(edited,old).strikes>0);a.equal(r.replay(edited,r.solution(edited)).left,0);
 a.equal(r.trap(b,old,3,0),null);
});
test("reject a mapped board that overlaps, disconnects or exceeds bounds",()=>{
 for(const code of ["5;0,1;1,2","5;0,6","13;0,1","5;0,25"])a.throws(()=>r.fromWire(code));
});

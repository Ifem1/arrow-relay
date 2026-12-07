# Arrow Relay

**Pass the puzzle, not the screenshot.**

Arrow Relay is a browser puzzle for Gnome Tavern. Tap winding ribbons to pull them off the board. A blocked ribbon costs a strike. At four strikes, Pip goes poof and the run ends. The five original boards start easy and end with **Last Knot**. There is no timer.

## Try it in 60 seconds

**[Play Arrow Relay](https://arrow-relay.vercel.app/)** · [Watch the 43-second demo](https://arrow-relay.vercel.app/demo.mp4) · [Onyx realm](https://onyx.testnets.gno.land/r/g1m49ugde9us8wxnqvgy93z4u9xmew7f5708kvc9/arrow_relay_v2)

1. In the game, choose **Open demo run**. The Tangle opens with **10 ribbons and 2 strikes left**. Choose **Save my run → Copy**, then open the link in another tab to see the exact same position.
2. Open the [Onyx rescue record](https://onyx.testnets.gno.land/r/g1m49ugde9us8wxnqvgy93z4u9xmew7f5708kvc9/arrow_relay_v2:a779d20a406c1ef40e23914a9b085e550927293673a9adc8306ff54777fda76d). It shows **Finish verified** for that handoff. This is a confirmed testnet result, not a score displayed by the browser.
3. Back in the game, choose **Try a trap**. Only one ribbon tip changed. The old solution hits a blocker, but the new board is still solvable. You can open the [Onyx trap record](https://onyx.testnets.gno.land/r/g1m49ugde9us8wxnqvgy93z4u9xmew7f5708kvc9/arrow_relay_v2:764ec300998d99edc39de0da6bd452a1fa021acf5053c88ee356a47e3ca1dbd0) separately.

**No sign-in or wallet is needed** to play, pass a guest link, or read either record. A testnet wallet is only needed if you choose to publish a new run, trap, or finish on Onyx.

## What actually runs on Gno

The realm replays taps, instead of trusting a frontend score. The same bounded puzzle rules run in the browser and the realm:

| Action | On-chain check |
| --- | --- |
| Publish a handoff | Original board is solvable, and the tap history is legal, still active, and below four strikes. |
| Publish a trap | One tip changes direction into an empty adjacent cell; former clean route breaks; new board still clears. |
| Verify a finish | Replay the exact stored prefix plus the friend's taps. All ribbons must leave before strike four. |
| Read a result | `Render(id)` shows the stored board, inherited strikes, and validated finish. No wallet needed to read. |

Guest links are not signed or proof of identity. Registering a new record uses an Onyx testnet wallet. The realm has no rewards, token transfers, timers, or use of mainnet. It verifies legal moves, not that a human rather than software made them.

**Network:** Onyx, `onyx-1`. [Live realm](https://onyx.testnets.gno.land/r/g1m49ugde9us8wxnqvgy93z4u9xmew7f5708kvc9/arrow_relay_v2) · [Verified rescue](https://onyx.testnets.gno.land/r/g1m49ugde9us8wxnqvgy93z4u9xmew7f5708kvc9/arrow_relay_v2:a779d20a406c1ef40e23914a9b085e550927293673a9adc8306ff54777fda76d) · [Verified trap](https://onyx.testnets.gno.land/r/g1m49ugde9us8wxnqvgy93z4u9xmew7f5708kvc9/arrow_relay_v2:764ec300998d99edc39de0da6bd452a1fa021acf5053c88ee356a47e3ca1dbd0).

The Level 3 handoff was published with **10 ribbons left and two strikes used**. The network accepted the legal finish and published the validated trap. A transaction simulation rejected the forged continuation after strike four before broadcast.

| Confirmed Onyx transaction | Block | Hash |
| --- | ---: | --- |
| Realm deploy | 1652365 | `3CE96CDFB3ED53937EA8FB98005F2EF8FA6C1B9744F0BC2516CA9AAABF9E072E` |
| Handoff | 1652383 | `A566DA7EBA6220A9636F798BD08152782FB1E818B783AB7ACF9435A4F6BEBF2C` |
| Rescue | 1652390 | `A62C471A6CF6C5CF33B70E024AE6962562F22ABF99B4A72F8F01FE10C7FD34D3` |
| Trap | 1652393 | `96D126E6CF8B2A3DE786F4CA52078BF53684A7C77F1F526D927D5B4331562F8E` |

## GitHub and Vercel

Deploy from the repository root. Vercel reads `vercel.json`, runs `npm run build`, and serves `dist/`. No environment variables, wallet secrets, or server are needed. The browser build excludes Gno source and test fixtures.

## Run locally

```sh
npm test
npm run build
python -m http.server 8080 --directory dist
cd realm && gno test -v .
```

Open the local page in a browser. For public testnet publishing, use the website's Onyx transaction links or the GnoWeb actions `PublishRun`, `PublishTrap` and `Finish`; check the record again before describing it as verified. Use a disposable testnet wallet only.

## Project layout

- `build/`: browser game, board data, rule engine, and tests.
- `realm/`: real Gno verifier and shared Level 3 fixtures.
- `review/`: exact Level 3 demo replay data and captioned video renderer.

The board layouts, artwork and Pip were made for this project. The broad ribbon-arrow genre informed the puzzle; the original hook is the two ways of passing a board to a friend.

# word-heist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Qu-haku/word-heist/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Qu-haku/word-heist/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WORD HEIST is a 90-second anagram race against REX, a rival word-bot. You both build words from the same rack of 7 letter tiles — and if your word contains every letter of one of his words plus at least one more tile, you steal that word off his board and take its points too. He can steal from you the same way.

## How to play

- Type or click tiles to build a word of at least three letters. Use each tile once per word and play a word from the dictionary that is absent from both boards.
- Press Enter to play, Backspace to delete, or Esc to clear. The canvas buttons also handle every action.
- Add up each tile's points, then add 3 for five letters, 6 for six, or 12 for a seven-letter Full Rack.
- If your word contains every letter of an opposing word plus at least one more tile, you steal the highest-value qualifying word and its points. REX can steal from you too.
- The higher score at 90 seconds wins. Press Enter or click Play Again to start another round.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. The game is static files under `game/` with no build step and no network access. To hand the entry in, run `node main.ts` (it copies `game/` and `screenshots/` to the output directory and writes `dossier.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=pwewem6cf&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

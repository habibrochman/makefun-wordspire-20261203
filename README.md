# Wordspire — climb a tower of words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/habibrochman/makefun-wordspire-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/habibrochman/makefun-wordspire-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game people want to play: climb a tower of words. Each floor adds **one new letter** — rearrange **all** the tiles into a longer word that fits the clue, beat the clock, and reach the summit on floor 6.

## How to play

1. Each floor adds ONE new letter to your rack.
2. Rearrange ALL the tiles into a longer word that fits the clue.
3. Beat the clock — 3 lives, 2 hints, 6 floors to the summit.

Type letters to fill the slots, Enter to submit, Backspace to undo, or click a tile to place it. HINT drops the right letter into place, SHUFFLE re-deals the rack, SKIP costs a life and shows the word. A cleared floor pays 100 points per floor number, plus 5 per second left on the clock, plus a streak bonus for clean climbs. The best score is kept in your browser.

## The twist

The wordplay is the climb itself: every word you make is the seed of the next one — CAT grows into CART, then CRATE, CARTEL, SCARLET, CLEAREST. Four hand-checked towers (Cat, Eat, Sun, Rat), each with its own clues, and every other real word the tiles can spell is accepted too.

## Run it

```sh
# Serve the game folder with any static server, then open it in a desktop browser:
python3 -m http.server 8080 --directory game
# or: npx serve game
```

No install, no network, no build step — `game/index.html` and its ES modules only. Screenshots are real renders of the game (`?shot=start|play|feedback|end&seed=1` stages each scene).

---

<sub>Entered on [make.fun](https://make.fun/?ref=makefun-ruby-velvet-costume&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

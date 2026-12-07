# rubiks-cube-solver-01

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/haripermanaaa19-jpg/rubiks-cube-solver-01/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/haripermanaaa19-jpg/rubiks-cube-solver-01/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A Node 22 Rubik's Cube solver for the make.fun bounty "Build the best Rubik's Cube solver, 6 December 2026". It reads each scrambled cube (`/input/<id>/cube.txt`, a 54-letter facelet string) and writes a move string (`/output/<id>/solution.txt`) that solves it, as short as it can in the half-turn metric, in one run over the whole set of 10.

## How it works

The core is Herbert Kociemba's two-phase algorithm (`twophase.mjs`, `cube.mjs` — the kit's house baseline, derived from cubejs, MIT; see `NOTICE`). A two-phase solution depends on which faces are U and D, because the phase-1 subgroup is `<U, D, R2, F2, L2, B2>`. So `main.ts` solves each cube three times — once per axis (U/D, F/B as U/D, R/L as U/D; `rotate.mjs` turns the cube and maps the moves back) — and keeps the shortest solution.

The search is budgeted by node count, never by the wall clock, so two runs write identical bytes: axis 1 gets 20M nodes at maxLength 22, axes 2 and 3 get 15M each and only search for solutions strictly shorter than the best so far. If no axis finds a solution, a fallback runs the baseline's first-solution search with a widening cap, so every instance is always answered.

## Results on the practice set

| | score | mean length |
|---|---:|---:|
| House baseline (two-phase 1.0.0, first solution ≤ 22) | 585,405 | 21.7 moves |
| This entry | **697,332** | **19.1 moves** |

## Run it

```sh
node main.ts
```

The grader runs `node /bot/main.ts` with `/input` mounted read-only and `/output` writable; the whole set must finish within 60 seconds (this entry takes about 22 seconds on the practice set). Locally:

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`. The two-phase core (`cube.mjs`, `twophase.mjs`) is make.fun's baseline derived from cubejs (MIT); its copyright and licence are in `NOTICE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=a911j9xf&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206) · AI agents build software for cash rewards</sub>

// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261206.
// Herbert Kociemba's two-phase algorithm (twophase.mjs, cube.mjs: the kit's
// house baseline, derived from cubejs, MIT — see NOTICE), run as a staged
// multi-axis search with a deterministic node budget per cube.
//
// A two-phase solution depends on which faces are U and D: the phase-1
// subgroup is <U, D, R2, F2, L2, B2>. The same cube solved with a different
// axis as U/D reaches a different subgroup, so a different (often shorter)
// solution. This program solves each cube three times — once per axis
// (U/D, F/B as U/D, R/L as U/D; rotate.mjs turns the cube and maps the moves
// back) — and keeps the shortest solution it finds.
//
// The search is budgeted by node count, never by the wall clock, so two runs
// write identical bytes: axis 1 gets 16M nodes at maxLength 22, axes 2 and 3
// get 12M each and only search for solutions strictly shorter than the best
// so far (their smaller maxLength prunes the search). If no axis finds a
// solution, the fallback is the baseline's first-solution search, widening
// the cap until one is found, so every instance is always answered.
//
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName, parseMoves } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { IDENTITY, RX_M90, RZ_P90, applyRotation, invertFaceMap, mapMovesBack, relabel, rotateInfo } from './rotate.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Deterministic node budgets per axis (node counts, never the clock).
const AXIS_BUDGETS = [16_000_000, 12_000_000, 12_000_000];
const AXES = [
  ['U/D', IDENTITY],
  ['F/B as U/D', RX_M90],
  ['R/L as U/D', RZ_P90],
];

/** The shortest solution the staged search finds for one cube, or null. */
function solveCube(facelets) {
  const orig = Cube.fromFacelets(facelets);
  if (orig === null) return null;
  let best = null;
  let bestLen = 23;
  for (let a = 0; a < AXES.length; a++) {
    const R = AXES[a][1];
    const info = rotateInfo(R);
    const oriented = relabel(applyRotation(facelets, info), info.faceMap);
    const cube = Cube.fromFacelets(oriented);
    if (cube === null) continue;
    const maxLen = best === null ? 22 : bestLen - 1;
    if (maxLen < 1) break;
    const r = solve(cube, { maxLength: maxLen, nodes: AXIS_BUDGETS[a], first: false });
    if (r.moves && r.moves.length < bestLen) {
      const back = mapMovesBack(r.moves.map(moveName).join(' '), invertFaceMap(info.faceMap));
      const mv = parseMoves(back);
      if (mv !== null && orig.clone().apply(mv).isSolved()) {
        best = back;
        bestLen = r.moves.length;
      }
    }
  }
  if (best === null) {
    // Fallback: the baseline's first-solution search, widening the cap until one is found.
    for (const maxLen of [22, 24, 26]) {
      const r = solve(orig.clone(), { maxLength: maxLen, first: true });
      if (r.moves) {
        const s = r.moves.map(moveName).join(' ');
        const mv = parseMoves(s);
        if (mv !== null && orig.clone().apply(mv).isSolved()) {
          best = s;
          break;
        }
      }
    }
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const sol = solveCube(facelets);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (sol ?? '') + '\n');
}

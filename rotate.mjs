// Whole-cube rotations on the 54-facelet string (Kociemba order, faces U,R,F,D,L,B).
// Each facelet has a 3D position (x,y,z in -1..1) and outward normal.
// Position/normal per facelet index, derived from the net in cube.mjs.
const FACES = 'URFDLB';
const pos = new Array(54);
const nor = new Array(54);
for (let f = 0; f < 6; f++) {
  for (let n = 1; n <= 9; n++) {
    const i = 9 * f + n - 1;
    const row = ((n - 1) / 3 | 0) + 1; // 1..3 top..bottom as seen from outside
    const col = ((n - 1) % 3) + 1;     // 1..3 left..right
    const face = FACES[f];
    let p, q;
    if (face === 'U') { p = [col - 2, 1, row - 2]; q = [0, 1, 0]; }          // rows: B..F
    else if (face === 'D') { p = [col - 2, -1, 2 - row]; q = [0, -1, 0]; }  // rows: F..B (top of D's picture is F)
    else if (face === 'F') { p = [col - 2, 2 - row, 1]; q = [0, 0, 1]; }
    else if (face === 'B') { p = [2 - col, 2 - row, -1]; q = [0, 0, -1]; }
    else if (face === 'R') { p = [1, 2 - row, 2 - col]; q = [1, 0, 0]; }
    else /* L */ { p = [-1, 2 - row, col - 2]; q = [-1, 0, 0]; }
    pos[i] = p; nor[i] = q;
  }
}
const key = (v) => v.join(',');
const byPN = new Map();
for (let i = 0; i < 54; i++) byPN.set(key(pos[i]) + '|' + key(nor[i]), i);

function matVec(m, v) {
  return [m[0][0]*v[0]+m[0][1]*v[1]+m[0][2]*v[2], m[1][0]*v[0]+m[1][1]*v[1]+m[1][2]*v[2], m[2][0]*v[0]+m[2][1]*v[1]+m[2][2]*v[2]];
}
// Rotate cube by matrix R: facelet now at q is the one that was at R^-1(q).
// Returns {perm, faceMap} where perm[i] = source index for new facelet i,
// and faceMap[f] = face letter that R maps face f to (normal R(n_f)).
export function rotateInfo(R) {
  const Rt = [[R[0][0],R[1][0],R[2][0]],[R[0][1],R[1][1],R[2][1]],[R[0][2],R[1][2],R[2][2]]]; // transpose = inverse
  const perm = new Array(54);
  for (let i = 0; i < 54; i++) {
    const srcP = matVec(Rt, pos[i]), srcN = matVec(Rt, nor[i]);
    perm[i] = byPN.get(key(srcP) + '|' + key(srcN));
  }
  const faceMap = {};
  for (let f = 0; f < 6; f++) {
    const n = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]][f];
    const rn = matVec(R, n);
    const idx = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]].findIndex(v => v.join(',') === rn.join(','));
    faceMap[FACES[f]] = FACES[idx];
  }
  return { perm, faceMap };
}
export function applyRotation(str, info) {
  return info.perm.map(j => str[j]).join('');
}
// Map a move string from the rotated cube back to the original cube:
// a move of face f' on the rotated cube is a move of face f on the original,
// where R maps f -> f', i.e. f = R^-1(f'). faceMapInv maps f' -> f.
export function mapMovesBack(movesStr, faceMapInv) {
  return movesStr.split(/\s+/).filter(Boolean).map(tok => {
    const f = tok[0], suf = tok.slice(1);
    return (faceMapInv[f] ?? f) + suf;
  }).join(' ');
}
export function invertFaceMap(faceMap) {
  const inv = {};
  for (const [k, v] of Object.entries(faceMap)) inv[v] = k;
  return inv;
}
// Rotation matrices: Rx(-90): F->U ; Rz(+90): R->U
export const RX_M90 = [[1,0,0],[0,0,1],[0,-1,0]];   // about x by -90deg: (x,y,z)->(x,z,-y): +z->+y
export const RZ_P90 = [[0,-1,0],[1,0,0],[0,0,1]];   // about z by +90deg: (x,y,z)->(-y,x,z): +x->+y
export const IDENTITY = [[1,0,0],[0,1,0],[0,0,1]];
// Relabel the colours of a rotated facelet string back to the standard scheme:
// a facelet of colour f (the piece that was on face f) now sits on face R(f),
// so rename f -> R(f) using faceMap. After this the centres are standard again.
export function relabel(str, faceMap) {
  return str.split('').map(c => faceMap[c] ?? c).join('');
}

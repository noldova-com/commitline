/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { writeFileSync } from "node:fs";
import { load, pathOf } from "./ttf.mjs";
const [file, word, title, out] = process.argv.slice(2);
const f = load(file);
const s = 194.140625 / 1491, baseline = 252.344;
let x = 0, d = "", x0 = Infinity, x1 = -Infinity;
for (const ch of word) {
  const g = f.glyphOf(ch.charCodeAt(0)); const { contours, box } = f.contoursOf(g);
  for (const c of contours) d += pathOf(c, (px, py) => [x + px * s, baseline - py * s]);
  if (box) { x0 = Math.min(x0, x + box[0] * s); x1 = Math.max(x1, x + box[2] * s); }
  x += f.advance(g) * s;
}
const vx = x0 - 2, vw = x1 + 2 - vx;
writeFileSync(out, `<!--
@license
Copyright (c) Noldova.

This source code is licensed under the license found in the
LICENSE file in the root directory of this source tree.
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${+vx.toFixed(3)} 56.203 ${+vw.toFixed(3)} 201.396" fill="none"><title>${title}</title><path fill="currentColor" fill-rule="nonzero" d="${d}"/></svg>
`);
console.log(out, vx.toFixed(3), vw.toFixed(3));

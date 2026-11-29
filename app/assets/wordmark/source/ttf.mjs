/**
 * @license
 * Copyright (c) Noldova.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync } from "node:fs";
export function load(file) {
  const b = readFileSync(file);
  const n = b.readUInt16BE(4), tables = {};
  for (let i = 0; i < n; i++) { const o = 12 + i * 16; tables[b.toString("ascii", o, o + 4)] = b.readUInt32BE(o + 8); }
  const head = tables.head, upem = b.readUInt16BE(head + 18), longLoca = b.readInt16BE(head + 50) === 1;
  const numGlyphs = b.readUInt16BE(tables.maxp + 4), numH = b.readUInt16BE(tables.hhea + 34);
  const advance = g => b.readUInt16BE(tables.hmtx + 4 * Math.min(g, numH - 1));
  const lsb = g => g < numH ? b.readInt16BE(tables.hmtx + 4 * g + 2) : b.readInt16BE(tables.hmtx + 4 * numH + 2 * (g - numH));
  const loca = g => longLoca ? b.readUInt32BE(tables.loca + 4 * g) : 2 * b.readUInt16BE(tables.loca + 2 * g);
  const cmap = tables.cmap; let cmapFormat4 = null;
  for (let i = 0; i < b.readUInt16BE(cmap + 2); i++) { const p = b.readUInt16BE(cmap + 4 + 8 * i), e = b.readUInt16BE(cmap + 6 + 8 * i), off = b.readUInt32BE(cmap + 8 + 8 * i); if (p === 3 && e === 1) cmapFormat4 = cmap + off; }
  const glyphOf = code => {
    const segX2 = b.readUInt16BE(cmapFormat4 + 6), ends = cmapFormat4 + 14, starts = ends + segX2 + 2, deltas = starts + segX2, offs = deltas + segX2;
    for (let i = 0; i < segX2 / 2; i++) {
      const end = b.readUInt16BE(ends + 2 * i), start = b.readUInt16BE(starts + 2 * i);
      if (code >= start && code <= end) {
        const delta = b.readInt16BE(deltas + 2 * i), ro = b.readUInt16BE(offs + 2 * i);
        if (ro === 0) return (code + delta) & 0xffff;
        const g = b.readUInt16BE(offs + 2 * i + ro + 2 * (code - start));
        return g === 0 ? 0 : (g + delta) & 0xffff;
      }
    }
    return 0;
  };
  const contoursOf = g => {
    const start = tables.glyf + loca(g), end = tables.glyf + loca(g + 1);
    if (end === start) return { contours: [], box: null };
    const nc = b.readInt16BE(start), box = [b.readInt16BE(start + 2), b.readInt16BE(start + 4), b.readInt16BE(start + 6), b.readInt16BE(start + 8)];
    if (nc < 0) throw new Error("composite glyph " + g);
    let p = start + 10; const endPts = [];
    for (let i = 0; i < nc; i++) { endPts.push(b.readUInt16BE(p)); p += 2; }
    const count = endPts[nc - 1] + 1; p += 2 + b.readUInt16BE(p);
    const flags = [];
    while (flags.length < count) { const f = b[p++]; flags.push(f); if (f & 8) { let r = b[p++]; while (r--) flags.push(f); } }
    const xs = [], ys = []; let v = 0;
    for (const f of flags) { if (f & 2) { const d = b[p++]; v += f & 16 ? d : -d; } else if (!(f & 16)) { v += b.readInt16BE(p); p += 2; } xs.push(v); }
    v = 0;
    for (const f of flags) { if (f & 4) { const d = b[p++]; v += f & 32 ? d : -d; } else if (!(f & 32)) { v += b.readInt16BE(p); p += 2; } ys.push(v); }
    const contours = []; let s = 0;
    for (const e of endPts) { const pts = []; for (let i = s; i <= e; i++) pts.push({ x: xs[i], y: ys[i], on: (flags[i] & 1) === 1 }); contours.push(pts); s = e + 1; }
    return { contours, box };
  };
  const kernFormat0Pairs = new Map();
  if (tables.kern !== undefined) {
    let p = tables.kern + 4;
    const len = b.readUInt16BE(p + 2), cov = b.readUInt16BE(p + 4);
    if ((cov >> 8) === 0) { const np = b.readUInt16BE(p + 6); for (let i = 0; i < np; i++) { const q = p + 14 + 6 * i; kernFormat0Pairs.set(`${b.readUInt16BE(q)},${b.readUInt16BE(q + 2)}`, b.readInt16BE(q + 4)); } }
  }
  return { upem, glyphOf, contoursOf, advance, lsb, kern: (a, c) => kernFormat0Pairs.get(`${a},${c}`) ?? 0, hasGpos: tables.GPOS !== undefined, numGlyphs };
}
export function pathOf(contour, f) {
  const pts = contour; const n = pts.length; let start = pts.findIndex(t => t.on);
  const out = []; const at = i => pts[(i + n) % n];
  let first; if (start < 0) { first = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }; start = 0; } else first = at(start);
  const fmt = p => { const [x, y] = f(p.x, p.y); return `${+x.toFixed(3)} ${+y.toFixed(3)}`; };
  out.push(`M${fmt(first)}`);
  for (let k = 1; k <= n; k++) {
    const cur = at(start + k);
    if (cur.on) { const prev = at(start + k - 1); if (prev.on) out.push(`L${fmt(cur)}`); continue; }
    const next = at(start + k + 1);
    const end = next.on ? next : { x: (cur.x + next.x) / 2, y: (cur.y + next.y) / 2 };
    out.push(`Q${fmt(cur)} ${fmt(end)}`);
    if (next.on) k++;
  }
  out.push("Z");
  return out.join("");
}

/* Geometría de la iblioteka: módulos A/B con estantes curvos.
   Portado 1:1 de la lógica original (legacy/index.html). Lo usa el Configurador. */

const S = 300;

function disp(field, u, v, X, Y, box) {
  const nx = (X - (box.x + box.w / 2)) / (box.w / 2);
  const ny = (Y - (box.y + box.h / 2)) / (box.h / 2);
  const su = Math.sin(Math.PI * u), sv = Math.sin(Math.PI * v);
  if (field === 'lens') return [0.26 * S * su * nx * (1 - 0.55 * ny * ny), 0.26 * S * sv * ny * (1 - 0.55 * nx * nx)];
  if (field === 'wave') return [0.16 * S * su * Math.sin(Math.PI * ny), 0.1 * S * sv * Math.sin(Math.PI * nx)];
  return [0, 0];
}

function moduleLines(type, flipV, px, py, box, field) {
  const N = 14;
  const uA = [0.17, 0.38, 0.64], vT = [0.12, 0.33, 0.58, 0.82];
  const us = type === 'A' ? uA : uA.map((u) => 1 - u).reverse();
  const vs = flipV ? vT.map((v) => 1 - v).reverse() : vT;
  const lines = [];
  us.forEach((u) => { const pts = []; for (let k = 0; k <= N; k++) { const v = k / N; const d = disp(field, u, v, px + u * S, py + v * S, box); pts.push([u * S + d[0], v * S + d[1]]); } lines.push(pts); });
  vs.forEach((v) => { const pts = []; for (let k = 0; k <= N; k++) { const u = k / N; const d = disp(field, u, v, px + u * S, py + v * S, box); pts.push([u * S + d[0], v * S + d[1]]); } lines.push(pts); });
  return lines;
}

const MODS = [['A', false], ['B', false], ['B', true], ['A', true]];

export function frame(layout, field) {
  return MODS.map((m, i) => ({ x: layout.pos[i][0], y: layout.pos[i][1], o: layout.op[i], lines: moduleLines(m[0], m[1], layout.pos[i][0], layout.pos[i][1], layout.box, field) }));
}

export function lerpFrame(a, b, p) {
  const L = (x, y) => x + (y - x) * p;
  return a.map((m, i) => ({ x: L(m.x, b[i].x), y: L(m.y, b[i].y), o: L(m.o, b[i].o), lines: m.lines.map((ln, j) => ln.map((pt, k) => [L(pt[0], b[i].lines[j][k][0]), L(pt[1], b[i].lines[j][k][1])])) }));
}

export const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

export const pathD = (pts) => { let s = 'M'; for (let k = 0; k < pts.length; k++) { s += (k ? 'L' : '') + pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1); } return s; };
export const moduleTransform = (m) => 'translate(' + m.x.toFixed(1) + ' ' + m.y.toFixed(1) + ')';

/* Escribe un frame directo en el DOM (sin re-render de React): refs = [{ g, p: [path...] }] */
export function writeFrame(refs, fr) {
  if (!refs) return;
  for (let i = 0; i < refs.length && i < fr.length; i++) {
    const m = fr[i], it = refs[i];
    if (!it.g) continue;
    it.g.setAttribute('transform', moduleTransform(m));
    it.g.setAttribute('opacity', m.o.toFixed(3));
    for (let j = 0; j < it.p.length && j < m.lines.length; j++) if (it.p[j]) it.p[j].setAttribute('d', pathD(m.lines[j]));
  }
}

/* ---- CONFIGURADOR: layout según formato y separación ---- */
export function cfgLayout(fmt, sep) {
  const g = sep ? 70 : 4, cm = 10 / 3;
  if (fmt === 'doble_vertical') {
    const x0 = (1500 - 300) / 2, y1 = 900 - 32 * cm, y0 = y1 - (600 + g);
    return { pos: [[x0, y0], [x0, y0], [x0, y0 + 300 + g], [x0, y0 + 300 + g]], op: [1, 0, 1, 0], box: { x: x0, y: y0, w: 300, h: 600 + g }, w: 300, x0, y0, desk: false, top: false };
  }
  const w = 600 + g, x0 = (1500 - w) / 2;
  if (fmt === 'cuadruple') {
    const y1 = 900 - 32 * cm, y0 = y1 - (600 + g);
    return { pos: [[x0, y0], [x0 + 300 + g, y0], [x0, y0 + 300 + g], [x0 + 300 + g, y0 + 300 + g]], op: [1, 1, 1, 1], box: { x: x0, y: y0, w, h: 600 + g }, w, x0, y0, desk: false, top: false };
  }
  const y1 = fmt === 'doble_superior' ? 900 - 140 * cm : 900 - 22 * cm, y0 = y1 - 300;
  return { pos: [[x0, y0], [x0 + 300 + g, y0], [x0, y0], [x0 + 300 + g, y0]], op: [1, 1, 0, 0], box: { x: x0, y: y0, w, h: 300 }, w, x0, y0, desk: fmt === 'doble_superior', top: true, tapaAbajo: fmt === 'doble_superior' };
}

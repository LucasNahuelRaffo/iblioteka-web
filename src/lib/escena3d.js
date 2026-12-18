import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* Escenario 3D de los cuatro formatos (lo carga Formatos.jsx con import() dinámico).
   Todo se modela en código, sin archivos 3D: una esquina de una casa (piso de madera, alfombra, escritorio,
   silla, planta, lámpara) y los cuatro muebles armados con módulos de 90 × 90 cm con divisiones y estantes
   curvos (módulo B = espejo de A), con libros y cerámicas. Unidades en metros.
   Renderiza a demanda: solo dibuja mientras algo se anima; quieto no consume GPU.

   API: estado(activo, seleccionado) · intro(t 0..1, la entrada animada que maneja el scroll) · luz(on) · tapa(madera) · destruir().
   luz(on): atardece el ambiente, aparece la tapa iluminada del doble superior (tira LED cálida que baña los
   estantes) y se prenden las lámparas. Las luces existen desde el inicio en 0 → prender no recompila shaders. */

const E = 0.012;           // espesor de placa (12 mm)
const P = 0.144;           // profundidad en el borde exterior (14,4 cm)
const PMAX = 0.40;         // profundidad máxima, hacia el centro del cuádruple (40 cm)
const M = 0.9;             // lado del módulo
const LUZ = 0.012;         // separación entre módulos
const XR = 5.6;            // pared derecha
const CENIZA = 0xcdc8bf, MADERA = 0xffffff, PARED = 0xf6f3ee;
const LIBROS = [0xb8432f, 0x1f3a5f, 0xd6a23a, 0xece6d8, 0x232323, 0x6d7f5c, 0x9c7a5b, 0xc9c2b4, 0x7a2f2a];
const CERAMICA = [0xe8e1d4, 0xb5653d, 0x2b2b2b, 0xcfc6b5];

/* Generador pseudoaleatorio con semilla: la decoración sale igual en cada carga. */
const azar = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const suave = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/* Módulo A calcado de la foto frontal del cuádruple (mismos puntos que los dibujos técnicos, Planos.jsx):
   u de izquierda a derecha, v de arriba a abajo (0–1). Grilla de 4 × 4 huecos que se curva hacia el centro del cuádruple. */
const A_VERT = [
  [[0.146, 0], [0.146, 0.151], [0.149, 0.368], [0.149, 0.651], [0.139, 1]],
  [[0.363, 0], [0.363, 0.151], [0.359, 0.361], [0.336, 0.633], [0.328, 1]],
  [[0.644, 0], [0.644, 0.146], [0.631, 0.337], [0.615, 0.617], [0.611, 1]],
];
const A_HOR = [
  [[0, 0.151], [0.146, 0.151], [0.363, 0.151], [0.644, 0.146], [1, 0.139]],
  [[0, 0.368], [0.149, 0.368], [0.359, 0.361], [0.631, 0.337], [1, 0.331]],
  [[0, 0.651], [0.149, 0.651], [0.336, 0.633], [0.615, 0.617], [1, 0.617]],
];
/* Profundidad: 14,4 cm en los bordes exteriores y crece hasta 40 cm en la esquina que da al centro del cuádruple
   (u = 1, v = 1 en el módulo A). Así se ve en la foto de perfil: la unión entre módulos sobresale en el centro. */
const crece = (t) => { const x = Math.min(1, Math.max(0, t)); return 1 - (1 - x) * (1 - x); };
const prof = (u, v) => P + (PMAX - P) * crece(u) * crece(v);

/* Placa de 12 mm que sigue una curva del frente (puntos normalizados u,v) y se extruye hacia el frente con la
   profundidad de cada punto. retiro: la deja apenas atrás (evita el parpadeo donde se cruza con otra placa). */
function placa(puntos, n = 28, retiro = 0) {
  const c = new THREE.CatmullRomCurve3(puntos.map(([u, v]) => new THREE.Vector3(u * M, (1 - v) * M, 0)), false, 'catmullrom', 0.5);
  const pts = c.getSpacedPoints(n), L = [], R = [], D = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    const nx = (-ty / l) * E / 2, ny = (tx / l) * E / 2;
    L.push([p.x + nx, p.y + ny]); R.push([p.x - nx, p.y - ny]);
    D.push(prof(p.x / M, 1 - p.y / M) - retiro);
  });
  const pos = [], idx = [];
  const cara = (A, B) => {
    const base = pos.length / 3;
    A.forEach((q, i) => pos.push(...q, ...B[i]));
    for (let i = 0; i < A.length - 1; i++) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  };
  const Lf = L.map((q, i) => [q[0], q[1], D[i]]), Rf = R.map((q, i) => [q[0], q[1], D[i]]);
  const Lb = L.map((q) => [q[0], q[1], 0]), Rb = R.map((q) => [q[0], q[1], 0]);
  cara(Lf, Rf); cara(Rb, Lb); cara(Lb, Lf); cara(Rf, Rb);
  [0, n].forEach((i) => { const base = pos.length / 3; [Lb[i], Rb[i], Rf[i], Lf[i]].forEach((q) => pos.push(...q)); idx.push(base, base + 1, base + 2, base, base + 2, base + 3); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  /* Oclusión horneada: los laterales de la placa se oscurecen hacia el fondo del hueco (z = 0). */
  const col = [];
  for (let i = 2; i < pos.length; i += 3) { const k = 1 - 0.3 * Math.exp(-pos[i] / 0.05); col.push(k, k, k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/* Fondo del módulo (placa ceniza) con oclusión horneada: se oscurece cerca de cada placa y más en los rincones. */
function fondoModulo(lineas) {
  const ancho = M - 2 * E, n = 72;
  const g = new THREE.PlaneGeometry(ancho, ancho, n, n); g.translate(M / 2, M / 2, 0.004); g.deleteAttribute('uv');
  const segs = [];
  lineas.forEach((l) => {
    const c = new THREE.CatmullRomCurve3(l.map(([u, v]) => new THREE.Vector3(u * M, (1 - v) * M, 0)), false, 'catmullrom', 0.5);
    const p = c.getSpacedPoints(24);
    for (let i = 0; i < 24; i++) segs.push([p[i].x, p[i].y, p[i + 1].x, p[i + 1].y]);
  });
  const dSeg = (x, y, [ax, ay, bx, by]) => {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy);
  };
  const pos = g.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    let k = 1;
    [x - E, M - E - x, y - E, M - E - y].forEach((d) => { k *= 1 - 0.24 * Math.exp(-Math.max(0, d) / 0.022); });
    const cerca = {};
    segs.forEach((sg, j) => { const linea = Math.floor(j / 24), d = dSeg(x, y, sg) - E / 2; if (!(linea in cerca) || d < cerca[linea]) cerca[linea] = d; });
    Object.values(cerca).forEach((d) => { k *= 1 - 0.24 * Math.exp(-Math.max(0, d) / 0.022); });
    const v = Math.max(0.62, k); col.push(v, v, v);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/* Geometría del módulo A en una sola malla: marco, 3 divisiones y 3 estantes curvos, y el fondo (placa ceniza).
   B y las filas de abajo se obtienen reflejando (scale -1); el material es de doble cara, así la luz no se invierte. */
function geometriaModulo() {
  const e = E / M;
  const recorte = (l, k) => l.map((p, i) => { const q = p.slice(); if (i === 0) q[k] = e; if (i === l.length - 1) q[k] = 1 - e; return q; });
  const fondo = fondoModulo([...A_VERT, ...A_HOR]);
  const partes = [
    placa([[0, e / 2], [1, e / 2]], 24), placa([[0, 1 - e / 2], [1, 1 - e / 2]], 24),
    placa([[e / 2, e], [e / 2, 1 - e]], 24), placa([[1 - e / 2, e], [1 - e / 2, 1 - e]], 24),
    ...A_HOR.map((l) => placa(recorte(l, 0))),
    ...A_VERT.map((l) => placa(recorte(l, 1), 28, 0.0006)),
    fondo,
  ];
  const g = mergeGeometries(partes);
  partes.forEach((x) => x.dispose());
  return g;
}

/* Huecos del módulo A: posición, ancho y alto útil de cada uno (columna ci, fila ri, de arriba a abajo). */
const entre = (l, k, t) => {
  for (let i = 0; i < l.length - 1; i++) {
    const a = l[i], b = l[i + 1];
    if (t <= b[k] || i === l.length - 2) { const f = (t - a[k]) / ((b[k] - a[k]) || 1); return a[1 - k] + (b[1 - k] - a[1 - k]) * f; }
  }
  return 0;
};
const xV = (i, v) => (i < 0 ? 0 : i > 2 ? 1 : entre(A_VERT[i], 1, v));
const yH = (i, u) => (i < 0 ? 0 : i > 2 ? 1 : entre(A_HOR[i], 0, u));
function hueco(ci, ri) {
  const um = (xV(ci - 1, 0.5) + xV(ci, 0.5)) / 2;
  const vTop = yH(ri - 1, um), vBot = yH(ri, um), vm = (vTop + vBot) / 2;
  const u0 = Math.max(xV(ci - 1, vTop), xV(ci - 1, vBot)), u1 = Math.min(xV(ci, vTop), xV(ci, vBot));
  return { u: (u0 + u1) / 2, ancho: (u1 - u0) * M - E * 1.5, vTop, vBot, alto: (vBot - vTop) * M - E * 1.5, vm };
}

/* Formatos: posición en la casa y módulos (c columna, f fila de arriba a abajo; fx/fy = reflejos del módulo A),
   igual que los dibujos técnicos: B es el espejo de A y la fila de abajo va girada. */
const FORMATOS = {
  doble_superior: { cols: 2, filas: 1, pared: 'fondo', x: 0.15, y: 1.2, iluminada: true, mods: [{ c: 0, f: 0 }, { c: 1, f: 0, fx: 1 }] },
  cuadruple: { cols: 2, filas: 2, pared: 'fondo', x: 2.75, y: 0.32, mods: [{ c: 0, f: 0 }, { c: 1, f: 0, fx: 1 }, { c: 0, f: 1, fy: 1 }, { c: 1, f: 1, fx: 1, fy: 1 }] },
  doble_vertical: { cols: 1, filas: 2, pared: 'derecha', x: 0.35, y: 0.62, mods: [{ c: 0, f: 0 }, { c: 0, f: 1, fy: 1 }] },
  doble_inferior: { cols: 2, filas: 1, pared: 'derecha', x: 1.45, y: 0.12, tapa: true, mods: [{ c: 0, f: 0, fy: 1 }, { c: 1, f: 0, fx: 1, fy: 1 }] },
};

/* Tapa de madera apoyada arriba del mueble: atrás recta contra la pared; adelante sigue la profundidad del borde superior
   (en el doble inferior se curva hacia el centro, como la tapa curva de la foto del recibidor). */
function geometriaTapa(f, W, vuelo = 0.015, grosor = 0.02) {
  const fila = f.mods.filter((m) => m.f === 0);
  const frente = (x) => {
    const c = Math.min(f.cols - 1, Math.floor(x / (M + LUZ))), m = fila.find((q) => q.c === c) || fila[0];
    const local = Math.min(1, Math.max(0, (x - c * (M + LUZ)) / M));
    return prof(m.fx ? 1 - local : local, m.fy ? 1 : 0) + vuelo;
  };
  const sh = new THREE.Shape();
  sh.moveTo(-0.01, 0);
  for (let i = 0; i <= 48; i++) { const x = (W * i) / 48; sh.lineTo(x + (i === 0 ? -0.01 : i === 48 ? 0.01 : 0), frente(x)); }
  sh.lineTo(W + 0.01, 0); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: grosor, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 1 });
  g.rotateX(Math.PI / 2);   // la forma queda en el plano del piso (z = profundidad) y el espesor hacia abajo
  g.translate(0, grosor, 0);
  return g;
}

/* Texturas dibujadas en canvas (sin descargas): piso de tablas de roble y alfombra tejida. */
function texturaPiso() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d'), r = azar(7);
  const alto = 128;
  for (let fila = 0; fila < 8; fila++) {
    let px = -r() * 400;
    while (px < 1024) {
      const largo = 380 + r() * 420, tono = 0.9 + r() * 0.16;
      x.fillStyle = `rgb(${Math.round(184 * tono)}, ${Math.round(152 * tono)}, ${Math.round(118 * tono)})`;
      x.fillRect(px, fila * alto, largo, alto);
      x.globalAlpha = 0.08;
      for (let v = 0; v < 14; v++) {
        x.strokeStyle = r() > 0.5 ? '#5a3b1f' : '#f3dcbc'; x.lineWidth = 1 + r() * 1.5;
        const y = fila * alto + 6 + r() * (alto - 12);
        x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + largo * 0.3, y + (r() - 0.5) * 10, px + largo * 0.7, y + (r() - 0.5) * 10, px + largo, y); x.stroke();
      }
      x.globalAlpha = 1;
      x.fillStyle = 'rgba(70, 45, 25, .35)'; x.fillRect(px, fila * alto, 2, alto);
      px += largo;
    }
    x.fillStyle = 'rgba(70, 45, 25, .3)'; x.fillRect(0, fila * alto, 1024, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
/* Enchapados de la tapa (catálogo MADERAS): base, veta oscura y veta clara (rgb). */
const MADERAS_3D = {
  kiri: ['#ddc39b', '150,105,60', '255,240,215'],
  paraiso: ['#8f5c37', '62,32,14', '196,138,92'],
  guatambu: ['#d3b276', '135,95,40', '250,232,188'],
};
/* Enchapado con veta suave, para la tapa de madera. Las UV de la tapa están en metros: una repetición por metro. */
function texturaMadera(id = 'kiri') {
  const [base, oscura, clara] = MADERAS_3D[id] || MADERAS_3D.kiri;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const x = c.getContext('2d'), r = azar(19);
  x.fillStyle = base; x.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 70; i++) {
    const y = r() * 256, a = 0.04 + r() * 0.08;
    x.strokeStyle = r() > 0.4 ? `rgba(${oscura},${a})` : `rgba(${clara},${a + 0.04})`; x.lineWidth = 0.6 + r() * 2.2;
    x.beginPath(); x.moveTo(0, y);
    for (let px = 0; px <= 1024; px += 64) x.lineTo(px, y + Math.sin(px / 180 + i) * (2 + r() * 3));
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function texturaAlfombra() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d'), r = azar(3);
  x.fillStyle = '#e9e3d6'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() > 0.5 ? 'rgba(120,100,80,.06)' : 'rgba(255,255,255,.12)'; x.fillRect(r() * 512, r() * 512, 2, 2); }
  x.strokeStyle = '#b5653d'; x.lineWidth = 6; x.strokeRect(26, 26, 460, 460);
  x.strokeStyle = 'rgba(181,101,61,.55)'; x.lineWidth = 2; x.strokeRect(42, 42, 428, 428);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function crearEscena(contenedor, { onHover, onSelect, puntos, reducido }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf7f5f1);
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 80);


  /* Luces: cielo cálido + sol de tarde desde adelante-izquierda (como una ventana) con sombras suaves. */
  /* Luz de ambiente de interior (RoomEnvironment): da reflejos y rebotes suaves sin descargar un HDR. */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
  scene.environment = entorno; scene.environmentIntensity = 0.45;
  const cielo = new THREE.HemisphereLight(0xfffaf2, 0xcfc4b6, 0.75);
  scene.add(cielo);
  const sol = new THREE.DirectionalLight(0xfff1e0, 2.1);
  sol.position.set(-3, 7, 6);
  sol.target.position.set(3, 0.8, 0.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 4.5, bottom: -3.5, near: 1, far: 18 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 4;
  scene.add(sol, sol.target);

  const desechar = [entorno];
  const mat = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra }); desechar.push(m); return m; };
  const malla = (geo, m, padre = scene, sombra = true) => { desechar.push(geo); const o = new THREE.Mesh(geo, m); o.castShadow = sombra; o.receiveShadow = true; padre.add(o); return o; };
  const caja = (w, h, d, m, x, y, z, padre, sombra) => { const o = malla(new THREE.BoxGeometry(w, h, d), m, padre, sombra); o.position.set(x, y, z); return o; };

  /* ---- Casa: paredes, zócalos, piso de roble y alfombra ---- */
  const matPared = mat(PARED);
  const fondo = malla(new THREE.PlaneGeometry(XR + 6, 5), matPared, scene, false); fondo.position.set((XR - 6) / 2, 2.5, 0);
  const der = malla(new THREE.PlaneGeometry(9, 5), matPared, scene, false); der.rotation.y = -Math.PI / 2; der.position.set(XR, 2.5, 4.5);
  const texPiso = texturaPiso(); desechar.push(texPiso);
  texPiso.repeat.set((XR + 12) / 1.7, 16 / 1.7);
  const piso = malla(new THREE.PlaneGeometry(XR + 12, 16), mat(0xffffff, { map: texPiso, roughness: 0.62 }), scene, false);
  piso.rotation.x = -Math.PI / 2; piso.position.set((XR - 2) / 2, 0, 8);
  const matZocalo = mat(0xfbfaf8);
  caja(XR + 6, 0.08, 0.015, matZocalo, (XR - 6) / 2, 0.04, 0.0075, scene, false);
  const zd = caja(9, 0.08, 0.015, matZocalo, XR - 0.0075, 0.04, 4.5, scene, false); zd.rotation.y = -Math.PI / 2;
  const texAlf = texturaAlfombra(); desechar.push(texAlf);
  const alfombra = malla(new THREE.PlaneGeometry(2.6, 1.9), mat(0xffffff, { map: texAlf, roughness: 1 }), scene, false);
  alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(3.75, 0.004, 2.1);
  const esquina = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(XR - 0.002, 0, 0.002), new THREE.Vector3(XR - 0.002, 5, 0.002)]);
  const matEsq = new THREE.LineBasicMaterial({ color: 0xd9d4cb }); desechar.push(esquina, matEsq);
  scene.add(new THREE.LineSegments(esquina, matEsq));

  /* ---- Escritorio de roble con patas negras, laptop, lámpara, taza; silla mostaza ---- */
  const roble = mat(0xb98a58, { roughness: 0.55 }), negro = mat(0x1d1d1d, { roughness: 0.5, metalness: 0.3 });
  const escritorio = new THREE.Group(); scene.add(escritorio);
  caja(1.9, 0.035, 0.66, roble, 1.06, 0.74, 0.38, escritorio);
  [[0.16, 0.1], [1.96, 0.1], [0.16, 0.66], [1.96, 0.66]].forEach(([x, z]) => caja(0.03, 0.72, 0.03, negro, x, 0.36, z, escritorio));
  caja(1.76, 0.025, 0.025, negro, 1.06, 0.7, 0.1, escritorio);
  /* Notebook: base de aluminio con teclado y trackpad; pantalla con marco, abierta ~105° desde la bisagra. */
  const alu = mat(0xc4c6ca, { roughness: 0.35, metalness: 0.6 }), teclas = mat(0x2b2c2f, { roughness: 0.7 });
  const pc = new THREE.Group(); pc.position.set(0.8, 0.7575, 0.42); pc.rotation.y = 0.12; escritorio.add(pc);
  malla(new RoundedBoxGeometry(0.31, 0.012, 0.215, 2, 0.004), alu, pc).position.y = 0.006;
  caja(0.26, 0.002, 0.095, teclas, 0, 0.0125, -0.025, pc, false);
  caja(0.1, 0.001, 0.062, mat(0xb6b8bc, { roughness: 0.3, metalness: 0.5 }), 0, 0.0122, 0.06, pc, false);
  const tapaPc = new THREE.Group(); tapaPc.position.set(0, 0.012, -0.105); tapaPc.rotation.x = -0.28; pc.add(tapaPc);
  malla(new RoundedBoxGeometry(0.31, 0.205, 0.007, 2, 0.003), alu, tapaPc).position.set(0, 0.1025, 0);
  const display = malla(new THREE.PlaneGeometry(0.285, 0.172), mat(0x1c2530, { roughness: 0.15, metalness: 0.1, emissive: 0x2c3e55, emissiveIntensity: 0.35 }), tapaPc, false);
  display.position.set(0, 0.106, 0.0037);
  const lamp = new THREE.Group(); lamp.position.set(1.8, 0.758, 0.5); escritorio.add(lamp);   // adelante y más baja: el doble superior sobresale hasta 40 cm
  malla(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 24), negro, lamp).position.y = 0.01;
  const brazo = malla(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), negro, lamp); brazo.position.set(-0.02, 0.16, 0); brazo.rotation.z = 0.15;
  const pantallaL = malla(new THREE.ConeGeometry(0.1, 0.13, 24, 1, true), mat(0xd6a23a, { side: THREE.DoubleSide, roughness: 0.6 }), lamp);
  pantallaL.position.set(-0.07, 0.31, 0.02); pantallaL.rotation.z = 0.5;
  /* Taza de café de cerámica sobre su plato: paredes, café adentro y asa. */
  const taza = new THREE.Group(); taza.position.set(1.36, 0.7575, 0.52); taza.rotation.y = -0.6; escritorio.add(taza);
  const ceramica = mat(0xb5653d, { roughness: 0.3 });
  malla(new THREE.CylinderGeometry(0.062, 0.05, 0.008, 32), mat(0xf1ece3, { roughness: 0.3 }), taza).position.y = 0.004;
  malla(new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.034, 0.004], [0.039, 0.03], [0.041, 0.075], [0.037, 0.075], [0.035, 0.03], [0.03, 0.009], [0, 0.009]].map(([a, b]) => new THREE.Vector2(a, b)), 32), ceramica, taza).position.y = 0.008;
  const cafe = malla(new THREE.CircleGeometry(0.036, 32), mat(0x3a2314, { roughness: 0.2 }), taza, false); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.072;
  const asa = malla(new THREE.TorusGeometry(0.019, 0.0055, 10, 20, Math.PI * 1.2), ceramica, taza); asa.rotation.z = -Math.PI * 0.6; asa.position.set(0.041, 0.046, 0);
  /* Silla escandinava: asiento tapizado mostaza, patas de roble; las traseras suben y sostienen un respaldo curvo.
     Corrida del escritorio y mirando hacia él (el respaldo queda del lado de la cámara). */
  const silla = new THREE.Group(); silla.position.set(1.02, 0, 1.12); silla.rotation.y = -0.3; scene.add(silla);
  const mostaza = mat(0xd6a23a, { roughness: 0.75 });
  malla(new RoundedBoxGeometry(0.44, 0.05, 0.42, 4, 0.02), mostaza, silla).position.y = 0.45;
  caja(0.4, 0.025, 0.38, roble, 0, 0.415, 0, silla);
  const pata = (x, z, alto, inclina) => { const o = malla(new THREE.CylinderGeometry(0.014, 0.011, alto, 10), roble, silla); o.position.set(x, alto / 2, z); o.rotation.x = inclina; return o; };
  pata(-0.18, -0.17, 0.43, 0.05); pata(0.18, -0.17, 0.43, 0.05);
  pata(-0.18, 0.19, 0.82, -0.06); pata(0.18, 0.19, 0.82, -0.06);
  [[-0.18], [0.18]].forEach(([x]) => { const t = malla(new THREE.CylinderGeometry(0.007, 0.007, 0.36, 8), roble, silla); t.rotation.x = Math.PI / 2; t.position.set(x, 0.16, 0.01); });
  const respaldo = malla(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 32, 1, true, -0.62, 1.24), mat(0xb98a58, { roughness: 0.55, side: THREE.DoubleSide }), silla);
  respaldo.position.set(0, 0.75, 0.24 - 0.34);

  /* ---- Planta grande junto a la cuádruple y lámpara de pie en el rincón ---- */
  const planta = new THREE.Group(); planta.position.set(2.32, 0, 0.42); scene.add(planta);
  const terracota = mat(0xb5653d, { roughness: 0.8 });
  malla(new THREE.CylinderGeometry(0.2, 0.15, 0.42, 28), terracota, planta).position.y = 0.21;
  malla(new THREE.CylinderGeometry(0.185, 0.185, 0.02, 28), mat(0x3b2e24, { roughness: 1 }), planta).position.y = 0.416;   // tierra apenas por encima del borde (sin superficies superpuestas)
  /* Ficus: hojas con forma (ovaladas en punta, apenas curvadas) sobre tres tallos, en lugar de poliedros. */
  const formaHoja = new THREE.Shape();
  formaHoja.moveTo(0, 0); formaHoja.bezierCurveTo(0.06, 0.03, 0.07, 0.12, 0, 0.2); formaHoja.bezierCurveTo(-0.07, 0.12, -0.06, 0.03, 0, 0);
  const geoHoja = new THREE.ShapeGeometry(formaHoja, 10);
  { const p = geoHoja.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -2.2 * x * x + 0.15 * y * (0.2 - y)); } geoHoja.computeVertexNormals(); }
  desechar.push(geoHoja);
  const hojas = [mat(0x4f6b3c, { roughness: 0.55, side: THREE.DoubleSide }), mat(0x6b8a4e, { roughness: 0.55, side: THREE.DoubleSide })];
  const rp = azar(11);
  [[0, 0, 1.55], [0.07, 0.04, 1.2], [-0.06, -0.03, 0.95]].forEach(([tx, tz, alto], ti) => {
    const tallo = malla(new THREE.CylinderGeometry(0.008, 0.012, alto - 0.4, 6), mat(0x5b4a36), planta); tallo.position.set(tx, 0.4 + (alto - 0.4) / 2, tz);
    for (let i = 0; i < 16 - ti * 3; i++) {
      const y = 0.55 + rp() * (alto - 0.55), a = rp() * Math.PI * 2, rr = 0.02 + rp() * 0.05, s2 = 0.75 + rp() * 0.6;
      const o = malla(geoHoja, hojas[i % 2], planta);
      o.position.set(tx + Math.cos(a) * rr, y, tz + Math.sin(a) * rr);
      o.rotation.set(-0.5 - rp() * 0.6, a + Math.PI / 2, (rp() - 0.5) * 0.6, 'YXZ'); o.scale.setScalar(s2);
    }
  });
  const pie = new THREE.Group(); pie.position.set(XR - 0.42, 0, 0.32); scene.add(pie);
  malla(new THREE.CylinderGeometry(0.15, 0.16, 0.025, 28), negro, pie).position.y = 0.0125;
  malla(new THREE.CylinderGeometry(0.012, 0.012, 1.55, 8), negro, pie).position.y = 0.78;
  const tulipa = malla(new THREE.CylinderGeometry(0.13, 0.2, 0.24, 28, 1, true), mat(0xf2ede4, { side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffe6bf, emissiveIntensity: 0.25 }), pie);
  tulipa.position.y = 1.62;
  /* Luces de las lámparas (apagadas hasta que se pide luz). Sin sombras: no suman costo de shadow map. */
  const focoPie = new THREE.PointLight(0xffc98a, 0, 6, 2); focoPie.position.set(XR - 0.42, 1.58, 0.36); scene.add(focoPie);
  const focoMesa = new THREE.PointLight(0xffc070, 0, 3, 2); focoMesa.position.set(1.72, 1.0, 0.52); scene.add(focoMesa);
  const matPantallaL = pantallaL.material;
  const fondoDia = new THREE.Color(0xf7f5f1), fondoNoche = new THREE.Color(0x2a2520);

  /* ---- Mesa ratona redonda de roble sobre la alfombra, con libro y florero; puf tejido al lado ---- */
  const ratona = new THREE.Group(); ratona.position.set(3.75, 0, 2.45); scene.add(ratona);
  malla(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 48), roble, ratona).position.y = 0.4;
  [0, 2.094, 4.189].forEach((a) => { const p = malla(new THREE.CylinderGeometry(0.014, 0.012, 0.39, 8), negro, ratona); p.position.set(Math.cos(a) * 0.24, 0.195, Math.sin(a) * 0.24); });
  caja(0.26, 0.035, 0.2, mat(0x1f3a5f, { roughness: 0.7 }), -0.08, 0.435, 0.04, ratona).rotation.y = 0.4;
  caja(0.22, 0.03, 0.17, mat(0xece6d8, { roughness: 0.7 }), -0.08, 0.467, 0.04, ratona).rotation.y = 0.25;
  const florero = malla(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.065, 0.06], [0.05, 0.14], [0.03, 0.2], [0.034, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)), 24), mat(0xe8e1d4, { roughness: 0.4 }), ratona);
  florero.position.set(0.14, 0.418, -0.06);
  [[-0.02, 0.36, 0.1], [0.03, 0.33, -0.12], [0.0, 0.4, 0]].forEach(([dx, h, rz]) => { const r2 = malla(new THREE.CylinderGeometry(0.004, 0.004, h, 4), mat(0x6d7f5c), ratona); r2.position.set(0.14 + dx, 0.6 + h / 2 - 0.15, -0.06); r2.rotation.z = rz; });
  const puf = malla(new THREE.CylinderGeometry(0.27, 0.29, 0.38, 36), mat(0xc9b9a0, { roughness: 1 }), scene); puf.position.set(4.72, 0.19, 0.95);   // entre el rincón y el doble inferior: no tapa ningún mueble
  const pufTapa = malla(new THREE.TorusGeometry(0.25, 0.04, 12, 36), mat(0xc2b196, { roughness: 1 }), scene); pufTapa.rotation.x = Math.PI / 2; pufTapa.position.set(4.72, 0.37, 0.95);

  /* ---- Muebles ---- */
  const texMadera = texturaMadera(); desechar.push(texMadera);
  /* Las otras maderas de la tapa del doble superior se dibujan recién cuando se eligen. */
  const texMaderas = { kiri: texMadera };
  const texDe = (id) => { if (!texMaderas[id]) { texMaderas[id] = texturaMadera(id); desechar.push(texMaderas[id]); } return texMaderas[id]; };
  const geoMod = geometriaModulo(); desechar.push(geoMod);
  const geoLibro = new THREE.BoxGeometry(1, 1, 1); geoLibro.translate(0, 0.5, 0.5);
  const geoVaso = new THREE.LatheGeometry([[0, 0], [0.035, 0], [0.045, 0.03], [0.04, 0.08], [0.022, 0.12], [0.02, 0.15], [0.026, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  desechar.push(geoLibro, geoVaso);
  const grupos = {}, proxies = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  Object.entries(FORMATOS).forEach(([id, f], idx) => {
    /* Melamina ceniza mate, de doble cara (los módulos reflejados invierten las caras). */
    const material = mat(CENIZA, { roughness: 0.82, envMapIntensity: 0.6, vertexColors: true, side: THREE.DoubleSide });
    const deco = mat(0xffffff, { roughness: 0.7, transparent: true });
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
    const libros = [], vasos = [], r = azar(41 + idx * 17);
    f.mods.forEach((md) => {
      const x0 = md.c * (M + LUZ), y0 = (f.filas - 1 - md.f) * (M + LUZ);
      const mod = new THREE.Mesh(geoMod, material); mod.castShadow = mod.receiveShadow = true;
      mod.scale.set(md.fx ? -1 : 1, md.fy ? -1 : 1, 1);
      mod.position.set(x0 + (md.fx ? M : 0), y0 + (md.fy ? M : 0), 0);
      cuerpo.add(mod);
      /* Decoración: unos huecos con libros (parados o apilados) y alguna cerámica, apoyados en el estante de abajo. */
      const huecos = [...Array(16).keys()].sort(() => r() - 0.5);
      const ubicar = (h) => {
        const k = hueco(h % 4, Math.floor(h / 4));
        const x = x0 + (md.fx ? 1 - k.u : k.u) * M;
        const base = y0 + (md.fy ? k.vTop * M : (1 - k.vBot) * M) + E / 2;
        return { x, base, ancho: k.ancho, alto: k.alto };
      };
      huecos.slice(0, 4).forEach((h) => {
        const k = ubicar(h);
        if (k.ancho < 0.06 || k.alto < 0.1) return;
        if (r() < 0.25) {
          for (let n = 0, y = k.base; n < 3; n++) {
            const gros = 0.022 + r() * 0.012;
            libros.push({ x: k.x + (r() - 0.5) * 0.02, y, w: Math.min(0.24, k.ancho * (0.7 + r() * 0.2)), h: gros, d: 0.1 + r() * 0.025, color: LIBROS[Math.floor(r() * LIBROS.length)] });
            y += gros;
          }
        } else {
          let x = k.x - k.ancho * 0.42 + r() * 0.02;
          const fin = x + k.ancho * (0.55 + r() * 0.3);
          while (x < fin) {
            const w = 0.018 + r() * 0.018;
            libros.push({ x: x + w / 2, y: k.base, w, h: Math.min(k.alto - 0.02, 0.15 + r() * 0.07), d: 0.11 + r() * 0.03, color: LIBROS[Math.floor(r() * LIBROS.length)] });
            x += w + 0.002;
          }
        }
      });
      huecos.slice(4, 5).forEach((h) => { const k = ubicar(h); if (k.alto > 0.14) vasos.push({ x: k.x, y: k.base, s: 0.8 + r() * 0.5, color: CERAMICA[Math.floor(r() * CERAMICA.length)] }); });
    });
    const W = f.cols * M + (f.cols - 1) * LUZ, H = f.filas * M + (f.filas - 1) * LUZ;
    const mats = [material, deco];
    if (f.tapa) {
      const mt = mat(MADERA, { map: texMadera, roughness: 0.5, transparent: true }); mats.push(mt);
      const t = malla(geometriaTapa(f, W), mt, cuerpo);
      t.position.y = H;
      vasos.push({ x: W * 0.78, y: H + 0.02, s: 1.6, color: CERAMICA[1] }, { x: W * 0.86, y: H + 0.02, s: 1.1, color: CERAMICA[0] });
      for (let k = 0, y = H + 0.02; k < 4; k++) { const gros = 0.025 + k * 0.004; libros.push({ x: W * 0.2, y, w: 0.26 - k * 0.02, h: gros, d: 0.18, color: LIBROS[k * 2] }); y += gros; }
    }
    /* Tapa iluminada: madera arriba del mueble con una tira LED en el vuelo del frente que baña los estantes.
       La madera se ve si se eligió una tapa (tapaV) o con la luz prendida; la tira y los spots, solo con la luz (luzV). */
    let iluminada = null;
    if (f.iluminada) {
      const mt = mat(MADERA, { map: texMadera, roughness: 0.5, transparent: true, opacity: 0 });
      const tapa = malla(geometriaTapa(f, W, 0.035), mt, cuerpo, false);
      tapa.position.y = H;
      const mLed = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0 }); desechar.push(mLed);
      const tira = malla(new THREE.BoxGeometry(W - 0.04, 0.004, 0.012), mLed, cuerpo, false);
      tira.position.set(W / 2, H - 0.002, P + 0.045);
      /* Dos spots cálidos desde la tira, apuntando hacia abajo y al fondo del mueble (sin sombras). */
      const leds = [0.27, 0.73].map((fx) => {
        const s = new THREE.SpotLight(0xffc887, 0, 2.4, 1.15, 1, 2);
        s.position.set(W * fx, H - 0.01, P + 0.08); s.target.position.set(W * fx, -0.5, 0.02);
        cuerpo.add(s, s.target); return s;
      });
      iluminada = { mt, mLed, leds };
    }
    const inst = (geo, lista, fn) => {
      if (!lista.length) return;
      const im = new THREE.InstancedMesh(geo, deco, lista.length); im.castShadow = im.receiveShadow = true;
      lista.forEach((it, i) => { im.setMatrixAt(i, fn(it)); im.setColorAt(i, col.setHex(it.color)); });
      cuerpo.add(im);
    };
    inst(geoLibro, libros, (b) => m4.compose(new THREE.Vector3(b.x, b.y, 0.012), q, new THREE.Vector3(b.w, b.h, b.d)));
    inst(geoVaso, vasos, (vs) => m4.compose(new THREE.Vector3(vs.x, vs.y, P / 2), q, new THREE.Vector3(vs.s, vs.s, vs.s)));
    /* Caja invisible para el hover: el mueble tiene huecos y apuntar entre estantes no debe "soltarlo". */
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.08, PMAX + 0.06), new THREE.MeshBasicMaterial({ visible: false }));
    desechar.push(proxy.geometry, proxy.material);
    proxy.position.set(W / 2, H / 2, PMAX / 2); proxy.userData.id = id; g.add(proxy); proxies.push(proxy);
    if (f.pared === 'fondo') g.position.set(f.x, f.y, 0);
    else { g.rotation.y = -Math.PI / 2; g.position.set(XR, f.y, f.x); }
    g.userData = { id, W, H, idx, mats, cuerpo, iluminada, despegue: 0, velo: 1, brillo: 0, aparece: 1, sombra: true };
    scene.add(g); grupos[id] = g;
  });
  scene.updateMatrixWorld(true);

  /* ---- Cámara: vista general, vista de entrada (lejos y alto) y encuadre de cada formato ---- */
  const general = { pos: new THREE.Vector3(0.4, 1.6, 7.4), mira: new THREE.Vector3(3.35, 1.15, 0.8) };
  const lejana = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
  let intro = 1, introObj = 1, luzV = 0, luzObj = 0, tapaV = 0, tapaObj = 0;
  const vista = (id) => {
    if (!id) { const t = suave(intro); return { pos: lejana.pos.clone().lerp(general.pos, t), mira: lejana.mira.clone().lerp(general.mira, t) }; }
    const g = grupos[id], { W, H } = g.userData;
    const centro = g.localToWorld(new THREE.Vector3(W / 2, H / 2, P));
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion);
    const haciaGeneral = general.pos.clone().sub(centro).normalize();
    const dir = normal.multiplyScalar(0.55).add(haciaGeneral.multiplyScalar(0.45)).normalize();
    const tam = Math.max(W / camera.aspect, H) * 1.45 + 0.3;
    return { pos: centro.clone().add(dir.multiplyScalar(tam / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))), mira: centro };
  };
  const cam = { pos: general.pos.clone(), mira: general.mira.clone() };
  let destino = { pos: general.pos.clone(), mira: general.mira.clone() };
  const puntero = new THREE.Vector2(), paralaje = new THREE.Vector2();
  let activo = null, sel = null, raf = 0, ancho = 1, alto = 1;
  const k = reducido ? 1 : 0.08;

  const ajustarAspecto = () => {
    ancho = contenedor.clientWidth || 1; alto = contenedor.clientHeight || 1;
    camera.aspect = ancho / alto;
    /* En pantallas angostas la vista general se aleja para que entren los cuatro. */
    const lejos = Math.max(1, 1.85 / camera.aspect);
    general.pos.set(0.6 - (lejos - 1) * 0.6, 1.55, 7.4 * lejos);
    general.mira.set(3.3, 1.12 + (lejos - 1) * 0.6, 0.8);
    lejana.pos.copy(general.pos).add(new THREE.Vector3(1.6, 1.3, 4.2));
    lejana.mira.copy(general.mira).add(new THREE.Vector3(0.4, -0.2, 0));
    camera.updateProjectionMatrix();
    renderer.setSize(ancho, alto, false);
    destino = vista(sel);
    if (reducido) { cam.pos.copy(destino.pos); cam.mira.copy(destino.mira); }
  };

  const colorPared = new THREE.Color(PARED);
  const v = new THREE.Vector3(), derecha = new THREE.Vector3(), arriba = new THREE.Vector3();
  const cuadro = () => {
    raf = 0;
    let sigue = false;
    if (Math.abs(introObj - intro) > 1e-4) { intro += (introObj - intro) * (reducido ? 1 : 0.12); sigue = true; } else intro = introObj;
    if (!sel) destino = vista(null);
    /* Luz: fundido de ~1 s entre el día y el ambiente de noche con las luces cálidas prendidas. */
    if (Math.abs(luzObj - luzV) > 1e-3) { luzV += (luzObj - luzV) * (reducido ? 1 : 0.06); sigue = true; } else luzV = luzObj;
    const l = suave(luzV);
    if (Math.abs(tapaObj - tapaV) > 1e-3) { tapaV += (tapaObj - tapaV) * (reducido ? 1 : 0.1); sigue = true; } else tapaV = tapaObj;
    const tv = Math.max(l, suave(tapaV));
    cielo.intensity = 0.75 - 0.55 * l; sol.intensity = 2.1 - 1.9 * l; scene.environmentIntensity = 0.45 - 0.35 * l;
    scene.background.copy(fondoDia).lerp(fondoNoche, l);
    focoPie.intensity = 2.2 * l; focoMesa.intensity = 1.1 * l;
    tulipa.material.emissiveIntensity = 0.25 + 1.6 * l;
    matPantallaL.emissive.setHex(0xffb24a); matPantallaL.emissiveIntensity = 0.7 * l;
    const lerpV = (a, b) => { a.lerp(b, k); if (a.distanceToSquared(b) > 1e-7) sigue = true; };
    lerpV(cam.pos, destino.pos); lerpV(cam.mira, destino.mira);
    if (!reducido) { paralaje.lerp(puntero, 0.07); if (paralaje.distanceToSquared(puntero) > 1e-6) sigue = true; }
    camera.position.copy(cam.pos); camera.lookAt(cam.mira); camera.updateMatrix();
    derecha.setFromMatrixColumn(camera.matrix, 0); arriba.setFromMatrixColumn(camera.matrix, 1);
    camera.position.addScaledVector(derecha, paralaje.x * 0.4).addScaledVector(arriba, paralaje.y * 0.2);
    camera.lookAt(cam.mira); camera.updateMatrixWorld();

    for (const g of Object.values(grupos)) {
      const u = g.userData;
      /* Con selección: el elegido entero, el apuntado a medias, el resto casi transparente.
         Solo hover: el resto apenas se apaga, para no "parpadear" al recorrer la escena con el mouse. */
      const elegido = sel === u.id, apuntado = activo === u.id;
      const velo = sel ? (elegido ? 1 : apuntado ? 0.6 : 0.14) : activo ? (apuntado ? 1 : 0.55) : 1;
      const despegue = elegido || apuntado ? 0.06 : 0, brillo = apuntado || elegido ? 1 : 0;
      const aparece = suave((intro - u.idx * 0.12) / 0.5);
      const f = reducido ? 1 : 0.14;
      u.despegue += (despegue - u.despegue) * f; u.velo += (velo - u.velo) * f; u.brillo += (brillo - u.brillo) * f; u.aparece = aparece;
      if (Math.abs(despegue - u.despegue) > 1e-4 || Math.abs(velo - u.velo) > 1e-3 || Math.abs(brillo - u.brillo) > 1e-3) sigue = true;
      u.cuerpo.position.set(0, (1 - aparece) * 0.35, u.despegue);
      const op = u.velo * aparece;
      /* Atenuado: el mueble se funde hacia el color de la pared y sigue opaco (la transparencia de doble cara se ve
         despareja entre módulos reflejados). La transparencia queda solo para la entrada animada. */
      u.mats.forEach((m) => {
        if (!m.userData.base) m.userData.base = m.color.clone();
        m.color.copy(m.userData.base).lerp(colorPared, (1 - u.velo) * 0.9);
        m.opacity = aparece; m.transparent = aparece < 0.99; m.depthWrite = aparece > 0.99;
      });
      u.mats[0].emissive.setScalar(u.brillo * 0.07);
      if (u.iluminada) {
        const li = op * l, { mt, mLed, leds } = u.iluminada, ti = op * tv;
        mt.opacity = ti; mt.depthWrite = ti > 0.99; mLed.opacity = li; leds.forEach((s) => { s.intensity = 3.2 * li; });
      }
      /* La sombra depende solo de la entrada: al atenuar, el mueble sigue opaco y su sombra no se apaga (no "recarga"). */
      const sombra = aparece > 0.5;
      if (u.sombra !== sombra) { u.sombra = sombra; u.cuerpo.traverse((o) => { if (o.isMesh) o.castShadow = sombra; }); }
      u.cuerpo.visible = aparece > 0.001;
      g.updateMatrixWorld(true);
      /* Número flotante (HTML) proyectado sobre el borde superior del mueble. */
      const el = puntos[u.id];
      if (el) {
        v.set(u.W / 2, u.H + 0.16, P + u.despegue); g.localToWorld(v); v.project(camera);
        el.style.transform = `translate(${((v.x + 1) / 2 * ancho).toFixed(1)}px, ${((1 - v.y) / 2 * alto).toFixed(1)}px) translate(-50%, -50%)`;
        const ver = aparece > 0.6;
        el.style.opacity = ver ? '' : '0';
        el.style.pointerEvents = ver ? '' : 'none';
      }
    }
    renderer.render(scene, camera);
    if (sigue) raf = requestAnimationFrame(cuadro);
  };
  const pedir = () => { if (!raf) raf = requestAnimationFrame(cuadro); };

  /* ---- Puntero: paralaje, hover (raycast contra las cajas invisibles) y click ---- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const el = renderer.domElement;
  const tocar = (e) => {
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(proxies, false).find((h) => grupos[h.object.userData.id].userData.aparece > 0.6);
    return hit ? hit.object.userData.id : null;
  };
  let ultimoHover;
  const mover = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    if (!reducido) puntero.set(((e.clientX - r.left) / r.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2);
    const id = tocar(e);
    el.style.cursor = id ? 'pointer' : '';
    if (id !== ultimoHover) { ultimoHover = id; onHover(id); }
    pedir();
  };
  /* Al salir hacia un número (HTML encima del canvas) no se suelta el hover: lo maneja el botón. */
  const salir = (e) => {
    puntero.set(0, 0); pedir();
    if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.fmt__punto')) return;
    ultimoHover = null; onHover(null);
  };
  const click = (e) => onSelect(tocar(e));
  el.addEventListener('pointermove', mover);
  el.addEventListener('pointerleave', salir);
  el.addEventListener('click', click);

  const ro = new ResizeObserver(() => { ajustarAspecto(); pedir(); });
  ro.observe(contenedor);
  ajustarAspecto();
  cam.pos.copy(destino.pos); cam.mira.copy(destino.mira);
  pedir();

  return {
    /* activo = lo que se resalta (hover o selección); seleccionado = lo que encuadra la cámara. */
    estado(nuevoActivo, seleccionado) {
      activo = nuevoActivo || null;
      if ((seleccionado || null) !== sel) { sel = seleccionado || null; destino = vista(sel); }
      pedir();
    },
    /* Entrada animada (0 = lejos y sin muebles, 1 = vista general con todo armado). */
    intro(t, inmediato) {
      introObj = Math.min(1, Math.max(0, t));
      if (inmediato) { intro = introObj; destino = vista(sel); cam.pos.copy(destino.pos); cam.mira.copy(destino.mira); }
      pedir();
    },
    luz(on) { luzObj = on ? 1 : 0; pedir(); },
    /* Tapa de madera del doble superior: id de MADERAS ('kiri', 'paraiso', 'guatambu') o null = sin tapa. */
    tapa(id) {
      tapaObj = id ? 1 : 0;
      if (id) Object.values(grupos).forEach((g) => { const il = g.userData.iluminada; if (il) il.mt.map = texDe(id); });
      pedir();
    },
    destruir() {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener('pointermove', mover); el.removeEventListener('pointerleave', salir); el.removeEventListener('click', click);
      desechar.forEach((d) => d.dispose());
      renderer.dispose(); el.remove();
    },
  };
}

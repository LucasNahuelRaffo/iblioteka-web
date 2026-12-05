import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* Escenario 3D de los cuatro formatos (lo carga Formatos.jsx con import() dinámico).
   Todo se modela en código, sin archivos 3D: una esquina de una casa (piso de madera, alfombra, escritorio,
   silla, planta, lámpara) y los cuatro muebles armados con módulos de 90 × 90 cm con divisiones y estantes
   curvos (módulo B = espejo de A), con libros y cerámicas. Unidades en metros.
   Renderiza a demanda: solo dibuja mientras algo se anima; quieto no consume GPU.

   API: estado(activo, seleccionado) · intro(t 0..1, la entrada animada que maneja el scroll) · luz(on) · destruir().
   luz(on): atardece el ambiente, aparece la tapa iluminada del doble superior (tira LED cálida que baña los
   estantes) y se prenden las lámparas. Las luces existen desde el inicio en 0 → prender no recompila shaders. */

const E = 0.012;           // espesor de placa (12 mm)
const P = 0.144;           // profundidad del marco (14,4 cm)
const M = 0.9;             // lado del módulo
const LUZ = 0.012;         // separación entre módulos
const XR = 5.6;            // pared derecha
const CENIZA = 0xe2e0db, MADERA = 0xd8bc92, PARED = 0xfdfcfa, LINEA = 0x8f8f8a;
const LIBROS = [0xb8432f, 0x1f3a5f, 0xd6a23a, 0xece6d8, 0x232323, 0x6d7f5c, 0x9c7a5b, 0xc9c2b4, 0x7a2f2a];
const CERAMICA = [0xe8e1d4, 0xb5653d, 0x2b2b2b, 0xcfc6b5];

/* Generador pseudoaleatorio con semilla: la decoración sale igual en cada carga. */
const azar = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const suave = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/* Una placa curva: franja de espesor E siguiendo una curva cuadrática (en el plano del frente), extruida en profundidad. */
function placaCurva(a, c, b) {
  const curva = new THREE.QuadraticBezierCurve(new THREE.Vector2(...a), new THREE.Vector2(...c), new THREE.Vector2(...b));
  const pts = curva.getPoints(24), izq = [], der = [];
  pts.forEach((p, i) => {
    const t = curva.getTangent(i / 24), n = new THREE.Vector2(-t.y, t.x).multiplyScalar(E / 2);
    izq.push(p.clone().add(n)); der.push(p.clone().sub(n));
  });
  return new THREE.ExtrudeGeometry(new THREE.Shape([...izq, ...der.reverse()]), { depth: P, bevelEnabled: false, curveSegments: 1 });
}

/* Geometrías del módulo A (compartidas por todos los módulos; B se refleja con scale.x = -1). */
const ESTANTES = [[0.235, -0.006], [0.465, 0.008], [0.695, -0.005]];
const DIVISIONES = [[0.25, 0.22, 0.17], [0.5, 0.47, 0.42], [0.72, 0.7, 0.66]];
function geometriasModulo() {
  const g = [];
  const caja = (w, h, x, y) => { const b = new THREE.BoxGeometry(w, h, P); b.translate(x + w / 2, y + h / 2, P / 2); return b; };
  g.push(caja(M, E, 0, 0), caja(M, E, 0, M - E), caja(E, M - 2 * E, 0, E), caja(E, M - 2 * E, M - E, E));
  ESTANTES.forEach(([y, d]) => g.push(placaCurva([E, y], [M / 2, y + d * 2], [M - E, y])));
  DIVISIONES.forEach(([x0, x1, cx]) => g.push(placaCurva([x0, E], [cx, M / 2], [x1, M - E])));
  return g;
}
/* Huecos del módulo A (centro x y ancho útil a media altura; base y alto de cada fila). */
const COLS = [[0.106, 0.15], [0.325, 0.18], [0.567, 0.17], [0.786, 0.15]];
const FILAS = [[E, 0.235 - E / 2], [0.235 + E / 2, 0.465 - E / 2], [0.465 + E / 2, 0.695 - E / 2], [0.695 + E / 2, M - E]];

const FORMATOS = {
  doble_superior: { cols: 2, filas: 1, pared: 'fondo', x: 0.15, y: 1.2, iluminada: true },
  cuadruple: { cols: 2, filas: 2, pared: 'fondo', x: 2.75, y: 0.32 },
  doble_vertical: { cols: 1, filas: 2, pared: 'derecha', x: 0.35, y: 0.62 },
  doble_inferior: { cols: 2, filas: 1, pared: 'derecha', x: 1.45, y: 0.12, tapa: true },
};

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
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  contenedor.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf7f5f1);
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 80);

  /* Luces: cielo cálido + sol de tarde desde adelante-izquierda (como una ventana) con sombras suaves. */
  const cielo = new THREE.HemisphereLight(0xffffff, 0xe9e2d8, 2.5);
  scene.add(cielo);
  const sol = new THREE.DirectionalLight(0xfff6ea, 1.8);
  sol.position.set(-3, 7, 6);
  sol.target.position.set(3, 0.8, 0.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 4.5, bottom: -3.5, near: 1, far: 18 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 4;
  scene.add(sol, sol.target);

  const desechar = [];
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
  const gris = mat(0x9a9a9a, { roughness: 0.4, metalness: 0.5 });
  caja(0.34, 0.012, 0.24, gris, 0.82, 0.764, 0.42, escritorio);
  const pantalla = caja(0.34, 0.22, 0.008, gris, 0.82, 0.87, 0.3, escritorio); pantalla.rotation.x = -0.25;
  const lamp = new THREE.Group(); lamp.position.set(1.72, 0.758, 0.22); escritorio.add(lamp);
  malla(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 24), negro, lamp).position.y = 0.01;
  const brazo = malla(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), negro, lamp); brazo.position.set(0, 0.22, 0); brazo.rotation.z = 0.15;
  const pantallaL = malla(new THREE.ConeGeometry(0.1, 0.13, 24, 1, true), mat(0xd6a23a, { side: THREE.DoubleSide, roughness: 0.6 }), lamp);
  pantallaL.position.set(-0.08, 0.43, 0.02); pantallaL.rotation.z = 0.5;
  const taza = malla(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 20), mat(0xb5653d, { roughness: 0.5 }), escritorio); taza.position.set(1.35, 0.802, 0.5);
  /* Silla mostaza de asiento curvo. */
  const silla = new THREE.Group(); silla.position.set(1.0, 0, 1.08); silla.rotation.y = 0.28; scene.add(silla);
  const mostaza = mat(0xd6a23a, { roughness: 0.6 });
  const asiento = malla(new RoundedBoxGeometry(0.46, 0.05, 0.44, 3, 0.02), mostaza, silla); asiento.position.y = 0.46;
  const respaldo = malla(new RoundedBoxGeometry(0.44, 0.3, 0.04, 3, 0.02), mostaza, silla); respaldo.position.set(0, 0.74, -0.2); respaldo.rotation.x = -0.12;
  [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([x, z]) => { const p = malla(new THREE.CylinderGeometry(0.012, 0.01, 0.45, 8), roble, silla); p.position.set(x, 0.225, z); });

  /* ---- Planta grande junto a la cuádruple y lámpara de pie en el rincón ---- */
  const planta = new THREE.Group(); planta.position.set(2.32, 0, 0.42); scene.add(planta);
  const terracota = mat(0xb5653d, { roughness: 0.8 });
  malla(new THREE.CylinderGeometry(0.2, 0.15, 0.42, 28), terracota, planta).position.y = 0.21;
  malla(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 28), mat(0x3b2e24), planta).position.y = 0.41;
  const hoja = mat(0x5f7a4a, { roughness: 0.75, flatShading: true }), hoja2 = mat(0x7b9560, { roughness: 0.75, flatShading: true });
  const rp = azar(11);
  for (let i = 0; i < 34; i++) {
    const s = 0.06 + rp() * 0.07, a = rp() * Math.PI * 2, rr = 0.04 + rp() * 0.24, y = 0.6 + rp() * 0.95;
    const o = malla(new THREE.IcosahedronGeometry(s, 0), i % 3 ? hoja : hoja2, planta);
    o.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); o.rotation.set(rp() * 3, rp() * 3, rp() * 3); o.scale.set(0.7, 1.6, 0.35);
  }
  malla(new THREE.CylinderGeometry(0.012, 0.016, 0.9, 6), mat(0x4d5c3a), planta).position.y = 0.85;
  const pie = new THREE.Group(); pie.position.set(XR - 0.42, 0, 0.32); scene.add(pie);
  malla(new THREE.CylinderGeometry(0.15, 0.16, 0.025, 28), negro, pie).position.y = 0.0125;
  malla(new THREE.CylinderGeometry(0.012, 0.012, 1.55, 8), negro, pie).position.y = 0.78;
  const tulipa = malla(new THREE.CylinderGeometry(0.13, 0.2, 0.24, 28, 1, true), mat(0xf2ede4, { side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffe6bf, emissiveIntensity: 0.25 }), pie);
  tulipa.position.y = 1.62;
  /* Luces de las lámparas (apagadas hasta que se pide luz). Sin sombras: no suman costo de shadow map. */
  const focoPie = new THREE.PointLight(0xffc98a, 0, 6, 2); focoPie.position.set(XR - 0.42, 1.58, 0.36); scene.add(focoPie);
  const focoMesa = new THREE.PointLight(0xffc070, 0, 3, 2); focoMesa.position.set(1.6, 1.1, 0.28); scene.add(focoMesa);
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
  const puf = malla(new THREE.CylinderGeometry(0.27, 0.29, 0.38, 36), mat(0xc9b9a0, { roughness: 1 }), scene); puf.position.set(4.85, 0.19, 3.15);
  const pufTapa = malla(new THREE.TorusGeometry(0.25, 0.04, 12, 36), mat(0xc2b196, { roughness: 1 }), scene); pufTapa.rotation.x = Math.PI / 2; pufTapa.position.set(4.85, 0.37, 3.15);

  /* ---- Muebles ---- */
  const geos = geometriasModulo(); desechar.push(...geos);
  const bordes = geos.map((geo) => new THREE.EdgesGeometry(geo, 35)); desechar.push(...bordes);
  const geoLibro = new THREE.BoxGeometry(1, 1, 1); geoLibro.translate(0, 0.5, 0.5);
  const geoVaso = new THREE.LatheGeometry([[0, 0], [0.035, 0], [0.045, 0.03], [0.04, 0.08], [0.022, 0.12], [0.02, 0.15], [0.026, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  desechar.push(geoLibro, geoVaso);
  const grupos = {}, proxies = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  Object.entries(FORMATOS).forEach(([id, f], idx) => {
    const material = mat(CENIZA, { roughness: 0.78, transparent: true });
    const linea = new THREE.LineBasicMaterial({ color: LINEA, transparent: true }); desechar.push(linea);
    const deco = mat(0xffffff, { roughness: 0.7, transparent: true });
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
    const libros = [], vasos = [], r = azar(41 + idx * 17);
    for (let fi = 0; fi < f.filas; fi++) for (let c = 0; c < f.cols; c++) {
      const esB = (c + fi) % 2 === 1, x0 = c * (M + LUZ), y0 = fi * (M + LUZ);
      const mod = new THREE.Group();
      geos.forEach((geo, i) => { const o = new THREE.Mesh(geo, material); o.castShadow = o.receiveShadow = true; mod.add(o, new THREE.LineSegments(bordes[i], linea)); });
      if (esB) { mod.scale.x = -1; mod.position.x = x0 + M; } else mod.position.x = x0;
      mod.position.y = y0;
      cuerpo.add(mod);
      /* Decoración: unos huecos con libros (parados o apilados) y alguna cerámica. */
      const huecos = [...Array(16).keys()].sort(() => r() - 0.5);
      const xHueco = (ci) => x0 + (esB ? M - COLS[ci][0] : COLS[ci][0]);
      huecos.slice(0, 4).forEach((h) => {
        const ci = h % 4, fila = FILAS[Math.floor(h / 4)], ancho = COLS[ci][1], alto = fila[1] - fila[0];
        if (r() < 0.25) {
          for (let k = 0, y = fila[0]; k < 3; k++) {
            const gros = 0.022 + r() * 0.012;
            libros.push({ x: xHueco(ci) + (r() - 0.5) * 0.02, y: y0 + y, w: ancho * (0.7 + r() * 0.2), h: gros, d: 0.1 + r() * 0.025, color: LIBROS[Math.floor(r() * LIBROS.length)] });
            y += gros;
          }
        } else {
          let x = xHueco(ci) - ancho * 0.42 + r() * 0.02;
          const fin = x + ancho * (0.55 + r() * 0.3);
          while (x < fin) {
            const w = 0.018 + r() * 0.018;
            libros.push({ x: x + w / 2, y: y0 + fila[0], w, h: Math.min(alto - 0.02, 0.13 + r() * 0.07), d: 0.1 + r() * 0.03, color: LIBROS[Math.floor(r() * LIBROS.length)] });
            x += w + 0.002;
          }
        }
      });
      huecos.slice(4, 5).forEach((h) => vasos.push({ x: xHueco(h % 4), y: y0 + FILAS[Math.floor(h / 4)][0], s: 0.8 + r() * 0.5, color: CERAMICA[Math.floor(r() * CERAMICA.length)] }));
    }
    const W = f.cols * M + (f.cols - 1) * LUZ, H = f.filas * M + (f.filas - 1) * LUZ;
    const mats = [material, linea, deco];
    if (f.tapa) {
      const mt = mat(MADERA, { roughness: 0.55, transparent: true }); mats.push(mt);
      const t = malla(new THREE.BoxGeometry(W + 0.02, 0.02, P + 0.04), mt, cuerpo);
      t.position.set(W / 2, H + 0.01, (P + 0.04) / 2);
      vasos.push({ x: W * 0.78, y: H + 0.02, s: 1.6, color: CERAMICA[1] }, { x: W * 0.86, y: H + 0.02, s: 1.1, color: CERAMICA[0] });
      for (let k = 0, y = H + 0.02; k < 4; k++) { const gros = 0.025 + k * 0.004; libros.push({ x: W * 0.2, y, w: 0.26 - k * 0.02, h: gros, d: 0.18, color: LIBROS[k * 2] }); y += gros; }
    }
    /* Tapa iluminada: madera arriba del mueble con una tira LED en el vuelo del frente que baña los estantes.
       Solo se ve con la luz prendida (opacidad y potencia siguen a luzV). */
    let iluminada = null;
    if (f.iluminada) {
      const mt = mat(MADERA, { roughness: 0.55, transparent: true, opacity: 0 });
      const tapa = malla(new THREE.BoxGeometry(W + 0.02, 0.02, P + 0.06), mt, cuerpo, false);
      tapa.position.set(W / 2, H + 0.01, (P + 0.06) / 2);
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
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.08, P + 0.1), new THREE.MeshBasicMaterial({ visible: false }));
    desechar.push(proxy.geometry, proxy.material);
    proxy.position.set(W / 2, H / 2, P / 2); proxy.userData.id = id; g.add(proxy); proxies.push(proxy);
    if (f.pared === 'fondo') g.position.set(f.x, f.y, 0);
    else { g.rotation.y = -Math.PI / 2; g.position.set(XR, f.y, f.x); }
    g.userData = { id, W, H, idx, mats, cuerpo, iluminada, despegue: 0, velo: 1, brillo: 0, aparece: 1, sombra: true };
    scene.add(g); grupos[id] = g;
  });
  scene.updateMatrixWorld(true);

  /* ---- Cámara: vista general, vista de entrada (lejos y alto) y encuadre de cada formato ---- */
  const general = { pos: new THREE.Vector3(0.4, 1.6, 7.4), mira: new THREE.Vector3(3.35, 1.15, 0.8) };
  const lejana = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
  let intro = 1, introObj = 1, luzV = 0, luzObj = 0;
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

  const v = new THREE.Vector3(), derecha = new THREE.Vector3(), arriba = new THREE.Vector3();
  const cuadro = () => {
    raf = 0;
    let sigue = false;
    if (Math.abs(introObj - intro) > 1e-4) { intro += (introObj - intro) * (reducido ? 1 : 0.12); sigue = true; } else intro = introObj;
    if (!sel) destino = vista(null);
    /* Luz: fundido de ~1 s entre el día y el ambiente de noche con las luces cálidas prendidas. */
    if (Math.abs(luzObj - luzV) > 1e-3) { luzV += (luzObj - luzV) * (reducido ? 1 : 0.06); sigue = true; } else luzV = luzObj;
    const l = suave(luzV);
    cielo.intensity = 2.5 - 1.95 * l; sol.intensity = 1.8 - 1.6 * l;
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
      u.mats.forEach((m) => { m.opacity = op; m.depthWrite = op > 0.99; });
      u.mats[0].emissive.setScalar(u.brillo * 0.07);
      if (u.iluminada) {
        const li = op * l, { mt, mLed, leds } = u.iluminada;
        mt.opacity = li; mt.depthWrite = li > 0.99; mLed.opacity = li; leds.forEach((s) => { s.intensity = 3.2 * li; });
      }
      const sombra = op > 0.5;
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
    destruir() {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener('pointermove', mover); el.removeEventListener('pointerleave', salir); el.removeEventListener('click', click);
      desechar.forEach((d) => d.dispose());
      renderer.dispose(); el.remove();
    },
  };
}

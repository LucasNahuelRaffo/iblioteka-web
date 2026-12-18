/* Dibujos técnicos a línea (Correcciones 1.2, 6.1 y 6.2): módulos A/B y los cuatro formatos.
   Geometría calcada de la foto frontal del cuádruple (C1-cuadruple.jpg): cada módulo es una grilla de 4 × 4 huecos
   (3 divisiones verticales + 3 estantes de 12 mm) que se curvan hacia el centro del cuádruple.
   B es el espejo de A. En la fila de abajo los módulos van girados 180° (letra invertida en el dibujo).
   Escala: 3 unidades = 1 cm. Colores por CSS (.pl-*), así sirven en fondo oscuro o claro. */
import { useEffect, useId, useRef } from 'react';
import { formato, medidas, num } from '../data/catalogo.js';

const U = 3;            // unidades por cm
const S = 90 * U;       // módulo 90 cm
const E = 1.2 * U;      // espesor 12 mm
const G = 1.2 * U;      // luz entre módulos 1,2 cm

/* Módulo A, coordenadas normalizadas (0–1, origen arriba a la izquierda), frente de cada panel. */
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

/* Curva suave por los puntos (Catmull-Rom → Bézier cúbica). */
function curva(P) {
  let d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += 'C' + c1.map((n) => n.toFixed(1)).join(' ') + ' ' + c2.map((n) => n.toFixed(1)).join(' ') + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
  }
  return d;
}

/* Animación de dibujo (estilo plano): al entrar en pantalla se trazan contorno, placas y cotas, en ese orden.
   El largo de cada trazo se mide en píxeles de pantalla (los trazos usan non-scaling-stroke) y va a --len.
   Sin JS o con «reducir movimiento», el dibujo se ve completo de entrada. Estilos: .pl--espera / .pl--anim en diseno.css. */
const TRAZOS = '.pl-linea, .pl-panel, .pl-hueco, .pl-cota';
function useDibujo() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    svg.classList.add('pl--espera');
    let fin;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const k = svg.getScreenCTM()?.a || 1;
      svg.querySelectorAll(TRAZOS).forEach((el) => {
        let L = 0;
        try { L = el.getTotalLength(); } catch { /* sin geometría */ }
        el.style.setProperty('--len', Math.ceil(L * k * 1.1 + 4) + 'px');
      });
      svg.classList.add('pl--anim');
      fin = setTimeout(() => svg.classList.add('pl--listo'), 3200);   // al terminar se quita el guionado (por si cambia el tamaño)
    }, { threshold: 0.35 });
    io.observe(svg);
    return () => { io.disconnect(); clearTimeout(fin); };
  }, []);
  return ref;
}

/* Un módulo en (x, y). fx: espejo horizontal (A → B). fy: espejo vertical (fila de abajo). letra: 'A' | 'B'. girada: letra invertida. */
function Modulo({ x, y, fx = false, fy = false, letra, girada = false, simple = false, r = 15, m = 0, dx = 0, dy = 0 }) {
  const id = 'pl-clip' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const T = ([u, v]) => [x + (fx ? 1 - u : u) * S, y + (fy ? 1 - v : v) * S];
  const lineas = [...A_VERT, ...A_HOR].map((l) => curva(l.map(T)));
  const cx = x + S / 2, cy = y + S / 2 + (fy ? -S * 0.012 : S * 0.012);
  return (
    <g className="pl-mod" style={{ '--m': m, '--dx': dx + 'px', '--dy': dy + 'px' }}>
      <clipPath id={id}><rect x={x + E} y={y + E} width={S - 2 * E} height={S - 2 * E} /></clipPath>
      {/* simple: una línea por placa (dibujos chicos); si no, el canto de 12 mm con doble línea */}
      <g clipPath={'url(#' + id + ')'}>
        {simple
          ? lineas.map((d, i) => <path key={'s' + i} className="pl-linea pl-placa" style={{ '--i': i }} d={d} />)
          : <>
            {lineas.map((d, i) => <path key={'p' + i} className="pl-panel pl-placa" style={{ '--i': i }} d={d} strokeWidth={E} />)}
            {lineas.map((d, i) => <path key={'h' + i} className="pl-hueco pl-placa" style={{ '--i': i }} d={d} strokeWidth={E - 1.6} />)}
          </>}
      </g>
      <rect className="pl-linea" x={x} y={y} width={S} height={S} />
      {!simple && <rect className="pl-linea" x={x + E} y={y + E} width={S - 2 * E} height={S - 2 * E} />}
      {letra && (
        <g className="pl-pop" style={{ transformOrigin: `${cx}px ${cy}px` }}><g transform={girada ? `rotate(180 ${cx} ${cy})` : undefined}>
          <circle className="pl-letra-c" cx={cx} cy={cy} r={r} />
          <text className="pl-letra" x={cx} y={cy} textAnchor="middle" dominantBaseline="central">{letra}</text>
        </g></g>
      )}
    </g>
  );
}

/* Cota con trazos a 45° en los extremos. vertical: el texto se gira. */
function Cota({ x1, y1, x2, y2, txt, vertical = false, k = 1, n = 0 }) {
  const t = 5 * k, fs = k > 1 ? 34 : 18;   // tamaño del texto en unidades del lienzo (ver .pl-cota-t)
  const tick = (x, y) => `M${x - t} ${y + t}L${x + t} ${y - t}`;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return (
    <g className="pl-cotag" style={{ '--n': n }}>
      <path className="pl-cota" d={`M${x1} ${y1}L${x2} ${y2}${tick(x1, y1)}${tick(x2, y2)}`} />
      {vertical
        ? <text className="pl-cota-t" x={mx + 6 * k + 0.75 * fs} y={my} textAnchor="middle" transform={`rotate(-90 ${mx + 6 * k + 0.75 * fs} ${my})`}>{txt}</text>
        : <text className="pl-cota-t" x={mx} y={my - 9 * k} textAnchor="middle">{txt}</text>}
    </g>
  );
}

/* Perfil lateral aproximado: 14,4 cm en el canto exterior, hasta 40 cm hacia el centro del cuádruple. */
function Perfil({ x, y }) {
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16, prof = 14.4 + 25.6 * (1 - (1 - t) * (1 - t));
    pts.push((x + prof * U).toFixed(1) + ' ' + (y + t * S).toFixed(1));
  }
  return (
    <g>
      <path className="pl-muro" d={`M${x} ${y - 14}V${y + S + 14}`} />
      <path className="pl-linea pl-perfil" d={`M${x} ${y}L${pts.join('L')}L${x} ${y + S}Z`} />
      <Cota x1={x} y1={y - 22} x2={x + 14.4 * U} y2={y - 22} txt="14,4" n={2} />
      <Cota x1={x} y1={y + S + 30} x2={x + 40 * U} y2={y + S + 30} txt="40 cm" n={3} />
    </g>
  );
}

/* 6.1 · Módulo A o B: vista frontal + perfil, con medidas. */
export function PlanoModulo({ tipo }) {
  const x = 24, y = 40, b = tipo === 'B';
  const px = x + S + 92;
  const ref = useDibujo();
  return (
    <svg ref={ref} className="pl" viewBox="0 0 560 384" role="img" aria-label={`Dibujo técnico del módulo ${tipo}: 90 × 90 cm, profundidad de 14,4 a 40 cm, placas de 12 mm`}>
      <Modulo x={x} y={y} fx={b} letra={tipo} />
      <Cota x1={x} y1={y + S + 30} x2={x + S} y2={y + S + 30} txt="90 cm" />
      <Cota x1={x + S + 26} y1={y} x2={x + S + 26} y2={y + S} txt="90 cm" vertical n={1} />
      <Perfil x={px} y={y} />
      <text className="pl-rot" x={x} y={378}>VISTA FRONTAL</text>
      <text className="pl-rot" x={px} y={378}>PERFIL (APROX.)</text>
    </svg>
  );
}

/* Posición de cada módulo por formato (en módulos, no en cm). La fila de abajo del cuádruple va girada 180°. */
const DISPOSICION = {
  doble_superior: [{ c: 0, f: 0, letra: 'A' }, { c: 1, f: 0, fx: true, letra: 'B' }],
  doble_inferior: [{ c: 0, f: 0, fy: true, letra: 'B', girada: true }, { c: 1, f: 0, fx: true, fy: true, letra: 'A', girada: true }],
  doble_vertical: [{ c: 0, f: 0, letra: 'A' }, { c: 0, f: 1, fy: true, letra: 'B', girada: true }],
  cuadruple: [
    { c: 0, f: 0, letra: 'A' }, { c: 1, f: 0, fx: true, letra: 'B' },
    { c: 0, f: 1, fy: true, letra: 'B', girada: true }, { c: 1, f: 1, fx: true, fy: true, letra: 'A', girada: true },
  ],
};

/* 6.2 · Formato: todos a la misma escala (mismo lienzo), así se comparan los tamaños reales. */
export function PlanoFormato({ id }) {
  const f = formato(id), d = medidas(f);
  const W = f.cols * S + (f.cols - 1) * G, H = f.filas * S + (f.filas - 1) * G;
  const VB = 2 * S + G + 210;
  const x = (VB - 120 - W) / 2, y = (VB - 80 - H) / 2;
  const tapa = f.tapas.length > 0;
  const tapaY = y - 9;   // arriba del mueble, como en las fotos C3–C5
  const ref = useDibujo();
  /* Vista explotada al pasar el mouse: cada módulo se aleja del centro del formato */
  const sep = (m) => [f.cols > 1 ? (m.c ? 7 : -7) : 0, f.filas > 1 ? (m.f ? 7 : -7) : 0];
  return (
    <svg ref={ref} className="pl pl--formato" viewBox={`0 0 ${VB} ${VB}`} role="img"
      aria-label={`Dibujo técnico del formato ${f.nombre}: ${f.compLarga}, ${num(d.W)} × ${num(d.H)} cm`}>
      {DISPOSICION[id].map((m, i) => { const [dx, dy] = sep(m); return <Modulo key={i} x={x + m.c * (S + G)} y={y + m.f * (S + G)} fx={m.fx} fy={m.fy} letra={m.letra} girada={m.girada} simple r={26} m={i} dx={dx} dy={dy} />; })}
      {tapa && <rect className="pl-tapa" x={x - 3} y={tapaY} width={W + 6} height="6" rx="1" />}
      <Cota x1={x} y1={y + H + 66} x2={x + W} y2={y + H + 66} txt={num(d.W) + ' cm'} k={2} />
      <Cota x1={x + W + 30} y1={y} x2={x + W + 30} y2={y + H} txt={num(d.H) + ' cm'} vertical k={2} n={1} />
    </svg>
  );
}

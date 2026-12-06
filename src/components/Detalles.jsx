import Counter from './Counter.jsx';

const SAND = '#E4E4E4', INK = '#0E0E0E';

/* ---- Ilustraciones animadas de cada tarjeta (las clases mA, q1, lift, etc. viven en global.css) ---- */
const igProps = (stroke) => ({ className: 'ig', viewBox: '0 0 240 84', 'aria-hidden': true, fill: 'none', stroke, strokeWidth: 2, strokeLinecap: 'round' });

const IgModulo = () => (
  <svg {...igProps(INK)}>
    <g className="mA"><rect x="48" y="4" width="66" height="66" rx="2" /><path d="M64 4C60 26 60 48 64 70M86 4C90 26 90 48 86 70M48 24C70 20 92 20 114 24M48 48C70 52 92 52 114 48" /></g>
    <g className="mB"><rect x="126" y="4" width="66" height="66" rx="2" /><path d="M154 4C150 26 150 48 154 70M176 4C180 26 180 48 176 70M126 24C148 20 170 20 192 24M126 48C148 52 170 52 192 48" /></g>
    <path className="dr" pathLength="1" d="M48 80H192" strokeWidth="1.5" />
  </svg>
);

const IgCuadruple = () => (
  <svg {...igProps(SAND)}>
    <g className="q q1"><rect x="86" y="6" width="32" height="32" rx="1.5" /><path d="M106 6C102 18 102 28 108 38M86 24C98 21 110 21 118 26" /></g>
    <g className="q q2"><rect x="120" y="6" width="32" height="32" rx="1.5" /><path d="M132 6C136 18 136 28 130 38M120 26C130 21 142 21 152 24" /></g>
    <g className="q q3"><rect x="86" y="40" width="32" height="32" rx="1.5" /><path d="M108 40C102 50 102 60 106 72M86 54C98 57 110 57 118 52" /></g>
    <g className="q q4"><rect x="120" y="40" width="32" height="32" rx="1.5" /><path d="M130 40C136 50 136 60 132 72M120 52C130 57 142 57 152 54" /></g>
  </svg>
);

const IgAltura = () => (
  <svg {...igProps(SAND)}>
    <path d="M40 80H200" strokeWidth="1.5" opacity="0.6" />
    <g className="lift"><rect x="70" y="10" width="76" height="40" rx="2" /><path d="M88 10C84 22 84 38 88 50M108 10C112 22 112 38 108 50M128 10C124 22 124 38 128 50" /></g>
    <path className="bar" d="M164 52V79M158 52H170M158 79H170" strokeWidth="1.5" />
    <text className="fadeT" x="176" y="70" fill={SAND} stroke="none" fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">32 cm</text>
  </svg>
);

const IgMaterial = () => (
  <svg {...igProps(SAND)}>
    <rect className="lyT" x="50" y="24" width="140" height="6" rx="1" fill={SAND} stroke="none" />
    <rect x="50" y="32" width="140" height="20" rx="1" />
    <path d="M60 52L72 32M76 52L88 32M92 52L104 32M108 52L120 32M124 52L136 32M140 52L152 32M156 52L168 32M172 52L184 32" strokeWidth="1" opacity="0.55" />
    <rect className="lyB" x="50" y="54" width="140" height="6" rx="1" fill={SAND} stroke="none" />
  </svg>
);

const IgTapa = () => (
  <svg {...igProps(INK)}>
    <rect className="slab" x="62" y="18" width="96" height="9" rx="2" fill="#D8BC92" strokeWidth="1.5" />
    <g><rect x="66" y="32" width="88" height="46" rx="2" /><path d="M84 32C80 44 80 66 84 78M110 32C114 44 114 66 110 78M136 32C132 44 132 66 136 78M66 54C88 50 132 50 154 54" /></g>
    <circle className="dot" cx="190" cy="34" r="6" fill="#D8BC92" strokeWidth="1.2" />
    <circle className="dot dot2" cx="190" cy="52" r="6" fill="#8A5A35" strokeWidth="1.2" />
    <circle className="dot dot3" cx="190" cy="70" r="6" fill="#C29A62" strokeWidth="1.2" />
  </svg>
);

const IgProfundidad = () => (
  <svg {...igProps(SAND)}>
    <path d="M60 4V80" strokeWidth="1.5" opacity="0.5" />
    <rect x="60" y="14" width="30" height="56" rx="1" />
    <path className="dr" pathLength="1" d="M90 14C138 20 150 32 150 42C150 52 138 64 90 70" />
    <path className="grow" d="M60 80H150M60 76V84M150 76V84" strokeWidth="1.5" />
    <text className="fadeT" x="158" y="46" fill={SAND} stroke="none" fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">40 cm</text>
  </svg>
);

/* ---- Tarjeta. tono: clara (arena) u oscura (borde). tam: grande (destacada, 2 filas) o ancha (toda la fila).
   Layout y responsive en styles/diseno.css (.det-*). ---- */
function Card({ tono = 'oscura', tam, title, num, Ig, value, text, extra }) {
  return (
    <article className={'det-card det-card--' + tono + (tam ? ' det-card--' + tam : '') + ' rv'}>
      <header className="det-card__cab"><span>{title}</span><span className="n">{num}</span></header>
      <div className="det-card__ig"><Ig /></div>
      <div className="det-card__valor">{value}</div>
      <div className="det-card__txt"><p>{text}</p>{extra}</div>
    </article>
  );
}

const unit = <span className="det-u"> cm</span>;
const MADERAS_TAPA = [['Kiri', '#D8BC92'], ['Paraíso', '#8A5A35'], ['Guatambú', '#C29A62']];

const figure = { margin: 0, display: 'flex', flexDirection: 'column', gap: 14 };
const capLine = { paddingTop: 12, borderTop: '1px solid #2C2C2C' };


export default function Detalles() {
  return (
    <section id="detalles" style={{ padding: 'clamp(80px, 9vw, 140px) 0', background: INK, color: '#F5F5F5' }}>
      <div style={{ padding: '0 var(--margen)', display: 'flex', flexDirection: 'column', gap: 56 }}>
        <div className="rv" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: 'clamp(36px, 4.8vw, 72px)', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1 }}><span style={{ color: SAND }}>Pensada</span> al detalle.</h2>
          <span className="lbl" style={{ fontSize: 18, fontWeight: 600, color: SAND }}>05 / Detalles</span>
        </div>

        <div className="det-grid">
          <Card tono="clara" tam="grande" title="Módulo" num="01" Ig={IgModulo} value={<span className="det-num"><Counter to={90} /> × <Counter to={90} />{unit}</span>} text="Dos módulos, A y B. Cada uno funciona solo o combinado." />
          <Card title="Formato cuádruple" num="02" Ig={IgCuadruple} value={<span className="det-num"><Counter to={181.2} dec={1} />{unit}</span>} text="De lado, con una luz sugerida de 1,2 cm entre módulos." />
          <Card title="Altura sugerida" num="03" Ig={IgAltura} value={<span className="det-num"><Counter to={32} />{unit}</span>} text="Desde el piso hasta la base del formato cuádruple." />
          <Card title="Material" num="04" Ig={IgMaterial} value={<span className="det-palabra">Melamina sobre MDF, 12 mm</span>} text="Color ceniza. Alta resistencia y fácil mantenimiento." />
          <Card title="Profundidad" num="05" Ig={IgProfundidad} value={<span className="det-num"><Counter to={14.4} dec={1} /> a <Counter to={40} />{unit}</span>} text="14,4 cm de marco; con la curva, hasta 40 cm en su punto más saliente." />
          <Card tono="clara" tam="ancha" title="Tapa extra" num="06" Ig={IgTapa} value={<span className="det-palabra">Madera enchapada laqueada</span>} text="Opcional para los formatos doble superior y doble inferior."
            extra={<ul className="det-maderas">{MADERAS_TAPA.map(([n, c]) => <li key={n}><i style={{ background: c }} />{n}</li>)}</ul>} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(440px, 100%), 1fr))', gap: 14 }}>
          <figure className="rv" style={figure}>
            <div style={{ borderRadius: 6, overflow: 'hidden', aspectRatio: '4 / 3', background: '#F5F5F5' }}><img loading="lazy" decoding="async" src="assets/C1-cuadruple.jpg" alt="iblioteka formato cuádruple, vacía, colgada en una pared blanca" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></div>
            <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14, ...capLine }}><span style={{ fontWeight: 700, color: '#F5F5F5' }}>Cuádruple · 2A + 2B</span><span style={{ color: '#B5B5B5' }}>181,2 × 181,2 cm</span></figcaption>
          </figure>
          <figure className="rv" style={figure}>
            <div style={{ borderRadius: 6, overflow: 'hidden', aspectRatio: '4 / 3', background: '#F5F5F5' }}><img loading="lazy" decoding="async" src="assets/C2-doble-superior.jpg" alt="iblioteka formato doble superior colgada sobre un escritorio de roble" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></div>
            <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14, ...capLine }}><span style={{ fontWeight: 700, color: '#F5F5F5' }}>Doble superior · 1A + 1B</span><span style={{ color: '#B5B5B5' }}>181,2 × 90 cm</span></figcaption>
          </figure>
        </div>

      </div>
    </section>
  );
}

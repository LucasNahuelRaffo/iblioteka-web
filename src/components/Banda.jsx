import { BAND } from '../data/bandTiles.js';

const LIGHT = '#E4E4E4', DARK = '#0E0E0E';
const noFx = { filter: 'none', backdropFilter: 'none', WebkitBackdropFilter: 'none' };

/* Banda del folleto: patrón de cuartos de círculo que "respira" + orbe flotante. */
export default function Banda() {
  return (
    <section aria-label="iblioteka" style={{ position: 'relative', height: 520, overflow: 'hidden', background: DARK, filter: 'none', opacity: 1 }}>
      <svg aria-hidden="true" className="bnd" viewBox="0 0 1664 520" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1, ...noFx }} shapeRendering="crispEdges">
        {BAND.map((t, i) => {
          if (t[0] === 'r') return <rect key={i} x={t[1]} y={t[2]} width="104" height="104" fill={t[3] ? LIGHT : DARK} />;
          if (t[0] === 'p') return <path key={i} d={t[1]} fill={t[2] ? LIGHT : DARK} />;
          return <path key={i} d={t[1]} stroke={LIGHT} strokeWidth="1.5" opacity="0.6" />;
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, margin: 0, ...noFx }}>
        <div className="orb" style={{ width: 400, aspectRatio: '1 / 1', borderRadius: '50%', background: LIGHT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 0 0 1.5px #E4E4E4', height: 400, flex: '0 0 auto', margin: 'auto', textAlign: 'center', boxSizing: 'border-box' }}>
          <span style={{ fontSize: 'clamp(48px, 7vw, 84px)', fontWeight: 800, letterSpacing: '-0.06em', color: DARK, lineHeight: 1, textAlign: 'center', display: 'block', marginLeft: '0.06em' }}>iblioteka</span>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: DARK, textAlign: 'center', display: 'block', marginLeft: '0.18em' }}>funcional · escultórica</span>
        </div>
      </div>
    </section>
  );
}

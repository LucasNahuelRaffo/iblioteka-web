import { WA_SHOWROOM } from '../config.js';

/* Los "opacity: 1" inline se mantienen a propósito: igual que en el original, en esta sección
   el reveal on scroll solo desplaza (no hace fade). */
const flat = { filter: 'none', backdropFilter: 'none', WebkitBackdropFilter: 'none', textShadow: 'none', opacity: 1 };
const BROWN = '#8C8C8C';
const btn = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 15, padding: '15px 24px', borderRadius: 999, minHeight: 48, ...flat };

export default function Showroom() {
  return (
    <section id="showroom" style={{ padding: 'var(--sec-pad) 0', ...flat }}>
      <div className="sec-in" style={{ display: 'flex', flexDirection: 'column', gap: 48, ...flat }}>
        <div className="rv" style={flat}>
          <p className="sec-id">07 / Estudio</p>
          <h2 className="t-titulo" style={{ maxWidth: 900 }}>Detrás de la iblioteka, <span>IRIZAR KON</span>.</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, ...flat }}>
          <div className="rv" style={{ flex: '1.3 1 480px', position: 'relative', borderRadius: 28, overflow: 'hidden', minHeight: 560, background: '#EDEDED', ...flat }}>
            <img loading="lazy" decoding="async" src="assets/ambiente-carmela.jpg" alt="iblioteka cuádruple junto al sillón Carmela en el showroom" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', display: 'block', ...flat }} />
            <div style={{ position: 'absolute', left: 20, bottom: 20, right: 20, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', ...flat }}>
              <span style={{ background: 'rgba(245,245,245,0.94)', borderRadius: 999, padding: '10px 16px', fontSize: 13, fontWeight: 600, ...flat }}>iblioteka + sillón Carmela</span>
            </div>
          </div>
          <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', gap: 24, ...flat }}>
            <div className="rv" style={{ background: '#FFFFFF', borderRadius: 28, padding: 36, display: 'flex', flexDirection: 'column', gap: 18, ...flat }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#111111', ...flat }}>El estudio</p>
              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: '#111111', ...flat }}>[Texto breve sobre IRIZAR KON: quiénes son, cómo diseñan y qué otras piezas hacen.]</p>
              <a href="https://www.instagram.com/irizarkon/" target="_blank" rel="noopener" style={{ fontWeight: 700, fontSize: 16, color: BROWN, textDecoration: 'none', ...flat }}>Ver más piezas en Instagram →</a>
            </div>
            <div style={{ background: '#111111', color: '#F5F5F5', borderRadius: 28, padding: 36, display: 'flex', flexDirection: 'column', gap: 18, ...flat, mixBlendMode: 'normal', transform: 'none' }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#E4E4E4', ...flat }}>Showroom</p>
              <p className="t-titulo2" style={flat}>Vení a verla en persona.</p>
              {/* Sin dirección ni horarios publicados (Correcciones 1.2): la visita se coordina por WhatsApp. */}
              <div style={{ display: 'flex', marginTop: 8, ...flat }}>
                <a className="btn cta" href={WA_SHOWROOM} target="_blank" rel="noopener" style={{ ...btn, fontWeight: 700 }}>Agendar visita</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

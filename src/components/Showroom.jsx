import { WA_SHOWROOM } from '../config.js';

/* Los "opacity: 1" inline se mantienen a propósito: igual que en el original, en esta sección
   el reveal on scroll solo desplaza (no hace fade). */
const flat = { filter: 'none', backdropFilter: 'none', WebkitBackdropFilter: 'none', textShadow: 'none', opacity: 1 };
const BROWN = '#8C8C8C';
const dtS = { fontSize: 14, color: '#B5B5B5', width: 90, flex: 'none', ...flat };
const ddS = { margin: 0, fontSize: 15, fontWeight: 600, ...flat };
const btn = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 15, padding: '15px 24px', borderRadius: 999, minHeight: 48, ...flat };

export default function Showroom() {
  return (
    <section id="showroom" style={{ padding: '120px 0', ...flat }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 32px', display: 'flex', flexDirection: 'column', gap: 48, ...flat }}>
        <div className="rv" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32, flexWrap: 'wrap', ...flat }}>
          <h2 style={{ margin: 0, fontSize: 'clamp(36px, 4.8vw, 72px)', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, maxWidth: 900, ...flat, WebkitTextFillColor: '#111111' }}>Detrás de la iblioteka, <span style={{ color: BROWN, ...flat, WebkitTextFillColor: BROWN, background: 'none' }}>IRIZAR KON</span>.</h2>
          <span className="lbl" style={{ fontSize: 18, fontWeight: 600, color: BROWN, ...flat }}>08 / Estudio</span>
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
            <div style={{ background: '#111111', color: '#F5F5F5', borderRadius: 28, padding: 36, display: 'flex', flexDirection: 'column', gap: 18, flex: '1 1 auto', ...flat, mixBlendMode: 'normal', transform: 'none' }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#E4E4E4', ...flat }}>Showroom</p>
              <p style={{ margin: 0, fontSize: 'clamp(26px, 2.6vw, 36px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.1, ...flat }}>Vení a verla en persona.</p>
              <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 12, ...flat }}>
                <div style={{ display: 'flex', gap: 16, ...flat }}><dt style={dtS}>Dirección</dt><dd style={ddS}>[DIRECCIÓN DEL SHOWROOM]</dd></div>
                <div style={{ display: 'flex', gap: 16, ...flat }}><dt style={dtS}>Horario</dt><dd style={ddS}>[DÍAS Y HORARIOS]</dd></div>
              </dl>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto', ...flat }}>
                <a className="btn cta" href={WA_SHOWROOM} target="_blank" rel="noopener" style={{ ...btn, fontWeight: 700 }}>Agendar visita</a>
                <a className="btn" href="[LINK GOOGLE MAPS]" style={{ ...btn, border: '1.5px solid #F5F5F5', color: '#F5F5F5', fontWeight: 600 }}>Cómo llegar</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

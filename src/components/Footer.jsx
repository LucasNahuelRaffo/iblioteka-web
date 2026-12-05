import { CONFIG, WA_GENERAL } from '../config.js';
import { InstagramIcon, MailIcon, PinIcon, WhatsAppIcon } from './icons.jsx';

const NAV = [['#inicio', 'Inicio'], ['#formatos', 'Formatos'], ['#configurador', 'Configurador'], ['#concepto', 'Concepto'], ['#showroom', 'Showroom'], ['#preguntas', 'Preguntas']];
const navLink = { fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', padding: '6px 0' };
const contact = { fontSize: 16, fontWeight: 500, padding: '4px 0', color: '#E4E4E4' };
const fb = { display: 'inline-flex', alignItems: 'center', gap: 10, minHeight: 48, padding: '12px 22px', borderRadius: 999, background: 'rgba(245,245,245,0.06)', border: '1px solid rgba(228,228,228,0.55)', color: '#F5F5F5', textDecoration: 'none', fontSize: 15, fontWeight: 600 };
const small = { fontSize: 13, color: '#B5B5B5' };

export default function Footer() {
  return (
    <footer style={{ padding: 0 }}>
      <div style={{ maxWidth: 'none', margin: '0 auto', position: 'relative', overflow: 'hidden', borderRadius: '36px 36px 0 0', background: '#111111', color: '#F5F5F5', padding: 'clamp(36px, 5vw, 64px) clamp(24px, 5vw, 64px) 32px', display: 'flex', flexDirection: 'column', gap: 8, width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 40, position: 'relative', zIndex: 1 }}>
          <nav aria-label="Pie de página" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {NAV.map(([href, label]) => <a key={href} className="fl" href={href} style={navLink}>{label}</a>)}
          </nav>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', textAlign: 'right' }}>
            <a className="fl" href="mailto:info@irizarkon.com" style={contact}>E-mail: info@irizarkon.com</a>
            <a className="fl" href={WA_GENERAL} target="_blank" rel="noopener" style={contact}>WhatsApp: {CONFIG.whatsappVisible}</a>
            <span style={{ fontSize: 16, fontWeight: 500, color: '#B5B5B5' }}>[DIRECCIÓN DEL SHOWROOM]</span>
          </div>
        </div>
        <p aria-hidden="true" className="fwm" style={{ margin: 'clamp(24px, 4vw, 56px) 0 0', fontSize: 'clamp(64px, 15.2vw, 232px)', fontWeight: 800, letterSpacing: '-0.065em', lineHeight: 0.85, textAlign: 'center', whiteSpace: 'nowrap', color: '#E4E4E4' }}>IBLIOTEKA</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, position: 'relative', zIndex: 1, marginTop: -8 }}>
          <a className="fb" href="https://www.instagram.com/irizarkon/" target="_blank" rel="noopener" style={fb}><InstagramIcon />Instagram</a>
          <a className="fb" href={WA_GENERAL} target="_blank" rel="noopener" style={fb}><WhatsAppIcon withHandset={false} />WhatsApp</a>
          <a className="fb" href="mailto:info@irizarkon.com" style={fb}><MailIcon />E-mail</a>
          <a className="fb" href="[LINK GOOGLE MAPS]" style={fb}><PinIcon />Showroom</a>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginTop: 28, paddingTop: 20, borderTop: '1px solid rgba(228,228,228,0.35)', position: 'relative', zIndex: 1 }}>
          <span style={small}>© IRIZAR KON · iblioteka</span>
          <span style={small}>Estantería modular de diseño</span>
        </div>
      </div>
    </footer>
  );
}

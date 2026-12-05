import { CONFIG, WA_GENERAL } from '../config.js';
import { InstagramIcon, MailIcon, PinIcon, WhatsAppIcon } from './icons.jsx';

/* Pie oscuro: navegación + contacto arriba, wordmark IBLIOTEKA grande, botones de contacto y créditos.
   La maquetación vive en styles/diseno.css (.ft) para poder reacomodarla en celular. */
const NAV = [['#inicio', 'Inicio'], ['#formatos', 'Formatos'], ['#configurador', 'Configurador'], ['#concepto', 'Concepto'], ['#showroom', 'Showroom'], ['#preguntas', 'Preguntas']];

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft__in">
        <div className="ft__top">
          <nav className="ft__nav" aria-label="Pie de página">
            {NAV.map(([href, label]) => <a key={href} className="fl" href={href}>{label}</a>)}
          </nav>
          <div className="ft__contacto">
            <a className="fl" href="mailto:info@irizarkon.com">E-mail: info@irizarkon.com</a>
            <a className="fl" href={WA_GENERAL} target="_blank" rel="noopener">WhatsApp: {CONFIG.whatsappVisible}</a>
            <span>[DIRECCIÓN DEL SHOWROOM]</span>
          </div>
        </div>
        <p aria-hidden="true" className="fwm">IBLIOTEKA</p>
        <div className="ft__botones">
          <a className="fb" href="https://www.instagram.com/irizarkon/" target="_blank" rel="noopener"><InstagramIcon />Instagram</a>
          <a className="fb" href={WA_GENERAL} target="_blank" rel="noopener"><WhatsAppIcon withHandset={false} />WhatsApp</a>
          <a className="fb" href="mailto:info@irizarkon.com"><MailIcon />E-mail</a>
          <a className="fb" href="[LINK GOOGLE MAPS]"><PinIcon />Showroom</a>
        </div>
        <div className="ft__pie">
          <span>© IRIZAR KON · iblioteka</span>
          <span>Estantería modular de diseño</span>
        </div>
      </div>
    </footer>
  );
}

import { CONFIG, WA_GENERAL } from '../config.js';
import Marca from './Marca.jsx';
import { InstagramIcon, MailIcon, WhatsAppIcon } from './icons.jsx';

/* 08 / Banner final (Correcciones 1.2): patrón geométrico de medios y cuartos de círculo negros sobre el tono de la
   ficha de IK, en gris y negro (#E6E6E6), con el logotipo al centro; abajo, una zona lisa para navegación y contacto.
   Sin dirección ni horarios del showroom. Estilos: .ft en styles/diseno.css. */
const NAV = [['#inicio', 'Inicio'], ['#concepto', 'Concepto'], ['#formatos', 'Formatos'], ['#configurador', 'Configurador'],
  ['#ambientes', 'Espacios'], ['#detalles', 'Instructivos'], ['#showroom', 'Estudio'], ['#preguntas', 'Preguntas']];

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft__banner">
        {/* Patrón renderizado a imagen (data/bandTiles.js, supermuestreo 8×): sin costuras entre baldosas */}
        <img className="ft__patron" src="assets/ft-patron.png" alt="" aria-hidden="true" width="3328" height="1040" loading="lazy" decoding="async" />
        <div className="ft__sello">
          <Marca className="ft__marca" />
          <span>Funcional · escultórica</span>
        </div>
      </div>

      <div className="ft__in">
        <nav className="ft__nav" aria-label="Pie de página">
          {NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="ft__contacto">
          <a href={WA_GENERAL} target="_blank" rel="noopener"><WhatsAppIcon withHandset={false} />WhatsApp {CONFIG.whatsappVisible}</a>
          <a href="mailto:info@irizarkon.com"><MailIcon />info@irizarkon.com</a>
          <a href="https://www.instagram.com/irizarkon/" target="_blank" rel="noopener"><InstagramIcon />@irizarkon</a>
        </div>
        <div className="ft__pie">
          <span>© IRIZAR KON · iblioteka</span>
          <span>Estantería modular de diseño</span>
        </div>
      </div>
    </footer>
  );
}

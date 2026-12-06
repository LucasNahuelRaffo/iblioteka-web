import { useEffect, useState } from 'react';
import { WA_GENERAL } from '../config.js';

/* Header estilo web de diseño: blanco, marca en negro, links grises y "Presupuestar" en rojo.
   Debajo de 960px los links pasan a un menú desplegable. */
/* 5 secciones: el configurador ya tiene su propio acceso en el botón "Presupuestar". */
const LINKS = [
  ['#formatos', 'Formatos'],
  ['#concepto', 'Concepto'],
  ['#ambientes', 'Ambientes'],
  ['#showroom', 'Showroom'],
  ['#preguntas', 'Preguntas'],
];

export default function Header() {
  const [abierto, setAbierto] = useState(false);

  /* Menú abierto: Escape lo cierra, la página de atrás no scrollea y, si se agranda la ventana, se cierra solo. */
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e) => { if (e.key === 'Escape') setAbierto(false); };
    const mq = window.matchMedia('(min-width: 961px)');
    const onMq = () => { if (mq.matches) setAbierto(false); };
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    document.documentElement.classList.add('menu-abierto');
    return () => { document.removeEventListener('keydown', onKey); mq.removeEventListener('change', onMq); document.documentElement.classList.remove('menu-abierto'); };
  }, [abierto]);

  const cerrar = () => setAbierto(false);

  return (
    <header className={'nav' + (abierto ? ' abierto' : '')}>
      <div className="nav__in">
        <a className="firma" href="#inicio" onClick={cerrar} aria-label="iblioteka, ir al inicio">
          {/* Isotipo de IRIZAR KON (el del favicon de la web de diseño), redibujado en vector. */}
          <svg className="firma__logo" viewBox="0 0 48 48" aria-hidden="true">
            <g fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
              <path d="M1.8 23.5 8 17.2l6.3 6.3L8 29.8Z" />
              <path d="M16.2 8.6 23.3 1.6l6.6 5.8-13.7 13Z" />
              <path d="M19.6 23.5 39.3 17l6.1 6.5-6.1 6.4Z" />
              <path d="M16.2 26.6l13.7 12.9-6.6 6-7.1-7Z" />
            </g>
          </svg>
          <span className="firma__texto">iblioteka</span>
        </a>
        <nav className="nav__links" id="nav-links" aria-label="Principal">
          {LINKS.map(([href, label], n) => (
            <a key={href} href={href} onClick={cerrar} style={{ '--i': n }}>
              <i aria-hidden="true">{String(n + 1).padStart(2, '0')}</i>{label}
            </a>
          ))}
          {/* Solo en el menú de celular: contacto directo al pie del panel. */}
          <div className="nav__pie" style={{ '--i': LINKS.length }}>
            <a href={WA_GENERAL} target="_blank" rel="noopener" onClick={cerrar}>WhatsApp</a>
            <a href="https://www.instagram.com/irizarkon/" target="_blank" rel="noopener" onClick={cerrar}>Instagram</a>
          </div>
        </nav>
        <a className="boton" href="#configurador" onClick={cerrar}>Presupuestar</a>
        <button className="nav__menu" type="button" aria-expanded={abierto} aria-controls="nav-links" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setAbierto((a) => !a)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}

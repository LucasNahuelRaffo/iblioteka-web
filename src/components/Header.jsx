import { useEffect, useState } from 'react';
import { WA_GENERAL } from '../config.js';
import Marca from './Marca.jsx';

/* Header: botón rojo de IRIZAR KON + logotipo, links y "Presupuestar" en rojo.
   Debajo de 960px los links pasan a un menú desplegable. */
/* Orden y nombres de las Correcciones 1.2. El configurador tiene su acceso en el botón "Presupuestar";
   "Instructivos" lleva a la sección Detalles. */
const LINKS = [
  ['#concepto', 'Concepto'],
  ['#ambientes', 'Espacios'],
  ['#formatos', 'Formatos'],
  ['#showroom', 'Estudio'],
  ['#detalles', 'Instructivos'],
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
        <a className="firma" href="#inicio" onClick={cerrar} aria-label="iblioteka de IRIZAR KON, ir al inicio">
          {/* Logo botón rojo de IRIZAR KON (imagen enviada por el estudio; reemplazar por el PNG original cuando llegue). */}
          <img className="firma__logo" src="assets/ik-boton.png" width="64" height="64" alt="" aria-hidden="true" decoding="async" />
          <Marca className="firma__texto" />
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

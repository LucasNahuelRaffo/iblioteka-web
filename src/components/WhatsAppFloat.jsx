import { useEffect, useState } from 'react';
import { WA_GENERAL } from '../config.js';
import { WhatsAppIcon } from './icons.jsx';

/* Negro y sin latido (Correcciones 1.2). Se oculta sobre el configurador y los formatos (ahí ya está "Continuar por WhatsApp"
   y lo taparía): sale con fundido + escala en vez de desaparecer de golpe. Hover: se eleva y despliega «Escribinos».
   Estilos: .wa-flot en styles/global.css. */
export default function WhatsAppFloat() {
  const [oculto, setOculto] = useState(false);

  useEffect(() => {
    const zonas = [document.querySelector('#configurador .cfg'), document.querySelector('#formatos')].filter(Boolean);
    if (!zonas.length || !('IntersectionObserver' in window)) return;
    const dentro = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? dentro.add(e.target) : dentro.delete(e.target)));
      setOculto(dentro.size > 0);
    }, { rootMargin: '0px 0px -120px 0px' });
    zonas.forEach((z) => io.observe(z));
    return () => io.disconnect();
  }, []);

  return (
    <a className={'wa-flot' + (oculto ? ' is-oculto' : '')} href={WA_GENERAL} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp"
      aria-hidden={oculto || undefined} tabIndex={oculto ? -1 : undefined}>
      <span className="wa-flot__txt" aria-hidden="true">Escribinos</span>
      <span className="wa-flot__ico"><WhatsAppIcon size={26} strokeWidth={1.7} /></span>
    </a>
  );
}

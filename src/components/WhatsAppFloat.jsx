import { useEffect, useState } from 'react';
import { WA_GENERAL } from '../config.js';
import { WhatsAppIcon } from './icons.jsx';

/* El aria-label es también el selector CSS de su animación (pop + anillo pulsante) en global.css.
   Se oculta sobre el configurador: ahí ya está "Continuar por WhatsApp" y lo taparía. */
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
    <a className="btn" href={WA_GENERAL} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp" aria-hidden={oculto || undefined} tabIndex={oculto ? -1 : undefined}
      style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 30, width: 60, height: 60, borderRadius: '50%', background: 'var(--rojo)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', opacity: oculto ? 0 : 1, visibility: oculto ? 'hidden' : 'visible', transition: 'opacity .3s ease, visibility .3s' }}>
      <WhatsAppIcon size={26} strokeWidth={1.7} />
    </a>
  );
}

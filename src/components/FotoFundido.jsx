import { useEffect, useState } from 'react';

/* Cambio de foto con fundido: la nueva se apila encima y entra (opacidad + leve zoom) recién cuando terminó de cargar;
   al terminar la animación se descarta la anterior. Así no hay saltos ni cuadros en blanco.
   p = { src, alt, pos?, fit? ('cover' | 'contain'), fondo? }. Lo usan los sliders de Concepto y En tu espacio.
   Las clases amb-entra / amb-espera viven en global.css. */
const base = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' };

export default function FotoFundido({ p }) {
  const [capas, setCapas] = useState([{ ...p, k: 0, lista: true }]);
  useEffect(() => {
    setCapas((cs) => (cs[cs.length - 1].src === p.src ? cs : [...cs.slice(-1), { ...p, k: cs[cs.length - 1].k + 1, lista: false }]));
  }, [p]);
  const ultima = capas.length - 1;
  return capas.map((c, n) => (
    <img key={c.k} src={c.src} alt={n === ultima ? c.alt : ''} aria-hidden={n !== ultima || undefined} loading="lazy" decoding="async"
      className={n === ultima && n > 0 ? (c.lista ? 'amb-entra' : 'amb-espera') : undefined}
      style={{ ...base, objectFit: c.fit || 'cover', objectPosition: c.pos || 'center', background: c.fondo || 'transparent' }}
      onLoad={n === ultima && !c.lista ? () => setCapas((cs) => cs.map((x) => (x.k === c.k ? { ...x, lista: true } : x))) : undefined}
      onAnimationEnd={n === ultima ? () => setCapas((cs) => cs.slice(-1)) : undefined} />
  ));
}

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../hooks/motion.js';

/* Portada: fotos en ambiente de fondo, de borde a borde, que van cambiando con fundido + zoom lento;
   el título y los botones (de la web de diseño) quedan por encima. Estilos en styles/diseno.css (.portada).
   pos = object-position de cada foto, para que el mueble quede a la derecha del texto.
   limpio = el fondo desenfocado de esa foto deja manchas oscuras detrás del título: se difumina más. */
const FOTOS = [
  { src: 'assets/G1-living.jpg', pos: '50% 45%', limpio: true, alt: 'iblioteka cuádruple en un living, sobre un sillón claro, con libros y cerámicas' },
  { src: 'assets/G2-escritorio.jpg', pos: '50% 35%', alt: 'iblioteka doble superior sobre un escritorio de madera con lámpara y silla' },
  { src: 'assets/G4-lectura.jpg', pos: '60% 45%', alt: 'iblioteka doble vertical junto a un sillón de cuero y una lámpara de pie' },
  { src: 'assets/G5-comedor.jpg', pos: '50% 45%', alt: 'iblioteka cuádruple en un comedor con mesa redonda de madera y vajilla de cerámica' },
  { src: 'assets/ambiente-carmela.jpg', pos: '55% 40%', alt: 'iblioteka cuádruple con libros de colores, delante de un sillón negro con base amarilla' },
];
const INTERVALO = 6000; // ms por foto

export default function Hero() {
  /* prev = la foto que sale: sigue visible (debajo) y con su zoom mientras la nueva aparece encima */
  const [{ i, prev }, setEst] = useState({ i: 0, prev: -1 });
  const ref = useRef(null);

  /* Avanza solo; se frena fuera de pantalla, con la pestaña oculta o con "reducir movimiento". */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let visible = true, timer = 0;
    const correr = () => {
      clearInterval(timer);
      if (visible && !document.hidden) timer = setInterval(() => setEst((s) => ({ i: (s.i + 1) % FOTOS.length, prev: s.i })), INTERVALO);
    };
    const onVis = () => correr();
    document.addEventListener('visibilitychange', onVis);
    let io;
    if ('IntersectionObserver' in window && ref.current) {
      io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; correr(); });
      io.observe(ref.current);
    }
    correr();
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVis); if (io) io.disconnect(); };
  }, []);

  return (
    <section id="inicio" className="portada" aria-labelledby="h-nombre" ref={ref}>
      <div className="portada__fondo">
        {FOTOS.map((x, n) => (
          <figure key={x.src} className={'portada__foto' + (x.limpio ? ' portada__foto--limpia' : '') + (n === i ? ' activa' : n === prev ? ' saliente' : '')} aria-hidden={n !== i}>
            <img className="difuso" src={x.src} alt="" aria-hidden="true" loading={n === 0 ? 'eager' : 'lazy'} decoding="async" />
            <img className="nitida" src={x.src} width="896" height="1200" alt={x.alt} style={{ objectPosition: x.pos }}
              loading={n === 0 ? 'eager' : 'lazy'} fetchpriority={n === 0 ? 'high' : undefined} decoding="async" />
          </figure>
        ))}
      </div>
      <div className="portada__texto">
        <span className="firma-hero">IRIZAR KON</span>
        <div className="nombre-caja"><h1 className="nombre" id="h-nombre">iblioteka</h1></div>
        <p className="lead">Una biblioteca modular de diseño argentino</p>
        <div className="portada__acciones">
          <a className="boton" href="#configurador"><span>Configurar y presupuestar</span><span aria-hidden="true">→</span></a>
          <a className="boton boton--contorno" href="#formatos">Ver los formatos</a>
        </div>
      </div>
    </section>
  );
}

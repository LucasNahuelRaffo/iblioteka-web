import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../hooks/motion.js';
import FotoFundido from './FotoFundido.jsx';

/* 02 / Concepto: texto + principios a la izquierda y slider de fotos a la derecha (incluye el packaging).
   Estilos en styles/diseno.css (.cpt). Los textos se reorganizan con IRIZAR KON (pendiente). */
const PRINCIPIOS = [
  ['Retícula modular', 'Dos módulos de 90 × 90 cm, A y B, que se combinan en cuatro formatos.'],
  ['Curvas que respiran', 'Los estantes y las divisiones se curvan y cambian el ritmo de cada hueco.'],
  ['Entre función y escultura', 'Ordena libros y objetos; vacía, se sostiene sola como pieza.'],
];

/* Packaging: provisorio con la foto de la caja que ya teníamos, hasta recibir la del estudio. */
const FOTOS = [
  { src: 'assets/concepto-living.jpg', pos: '50% 40%', pie: 'Cuádruple · 2A + 2B', alt: 'iblioteka cuádruple en un living luminoso, con libros y cerámicas, sobre dos sillones bouclé y una mesa de travertino.' },
  { src: 'assets/quad-angulo.jpg', pos: '50% 45%', pie: 'Las curvas, de perfil', alt: 'iblioteka cuádruple vacía vista en ángulo: los estantes y las divisiones curvas.' },
  { src: 'assets/quad-frontal.jpg', pos: '50% 45%', pie: 'Cuádruple · vista frontal', alt: 'iblioteka cuádruple vacía, de frente, colgada en una pared blanca.' },
  { src: 'assets/caja.jpg', fit: 'contain', fondo: '#ffffff', pie: 'Packaging · la caja de madera', alt: 'Caja de madera de la iblioteka con su gráfica de círculos negros y el logo de IRIZAR KON.' },
  { src: 'assets/cajas-accesorios.jpg', pos: '50% 50%', pie: 'Packaging · accesorios', alt: 'Cajas de accesorios de la iblioteka con tapitas, elástico y herrajes.' },
];
const INTERVALO = 5000;   // ms por foto: lo marca la barra de progreso (al terminar su animación pasa a la siguiente)

export default function Concepto() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const [visible, setVisible] = useState(false);
  const fig = useRef(null);
  const ir = (d) => setI((x) => (x + d + FOTOS.length) % FOTOS.length);
  const auto = !prefersReducedMotion();

  /* Solo avanza mientras se ve en pantalla (y sin el mouse encima). */
  useEffect(() => {
    if (!fig.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(fig.current);
    return () => io.disconnect();
  }, []);

  /* Precarga solo la siguiente foto. */
  useEffect(() => { const im = new Image(); im.decoding = 'async'; im.src = FOTOS[(i + 1) % FOTOS.length].src; }, [i]);

  const f = FOTOS[i];
  const corre = auto && visible && !pausa;
  return (
    <section id="concepto" className="cpt" aria-labelledby="h-concepto">
      <div className="cpt__grid">
        <div className="cpt__texto rv">
          <p className="cpt__etq">02 / Concepto</p>
          <h2 id="h-concepto"><span>Hay objetos que almacenan y ordenan.</span> Y hay objetos que cambian la manera en que uno percibe el espacio.</h2>
          <p className="cpt__desc">La <strong>iblioteka</strong> combina una retícula modular con líneas curvas que modifican el ritmo de sus divisiones. Organiza libros y objetos mientras redefine la pared que habita.</p>
          <ol className="cpt__lista">
            {PRINCIPIOS.map(([t, d], n) => (
              <li key={t}><span className="n">{String(n + 1).padStart(2, '0')}</span><div><b>{t}</b><p>{d}</p></div></li>
            ))}
          </ol>
          <a className="cpt__link" href="#formatos">Conocé los formatos <span aria-hidden="true">→</span></a>
        </div>

        {/* Galería: miniaturas a la izquierda + foto 4:5 con progreso, pie y flechas encima. Estilos: .cpt__foto en diseno.css */}
        <figure className="cpt__foto rv" ref={fig} aria-roledescription="carrusel" aria-label="Fotos de la iblioteka"
          onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}>
          <ul className="cpt__miniaturas" aria-label="Elegir foto">
            {FOTOS.map((x, n) => (
              <li key={x.src}>
                <button type="button" onClick={() => setI(n)} aria-label={'Ver foto ' + (n + 1) + ': ' + x.pie} aria-current={n === i || undefined}>
                  <img src={x.src} alt="" loading="lazy" decoding="async" style={{ objectFit: x.fit || 'cover', objectPosition: x.pos || 'center', background: x.fondo || 'transparent' }} />
                </button>
              </li>
            ))}
          </ul>
          <div className="cpt__marco">
            <FotoFundido p={f} />
            <div className="cpt__progreso" aria-hidden="true">
              {FOTOS.map((x, n) => (
                <span key={x.src} className={n < i ? 'listo' : undefined}>
                  {n === i && <i key={i} className={auto ? 'corre' : 'listo'} style={{ animationDuration: INTERVALO + 'ms', animationPlayState: corre ? 'running' : 'paused' }}
                    onAnimationEnd={() => ir(1)} />}
                </span>
              ))}
            </div>
            <figcaption className="cpt__pie">
              <span className="cpt__pildora" aria-live="polite"><b>{i + 1}/{FOTOS.length}</b>{f.pie}</span>
              <span className="cpt__ctrl">
                <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior">←</button>
                <button type="button" onClick={() => ir(1)} aria-label="Foto siguiente">→</button>
              </span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}

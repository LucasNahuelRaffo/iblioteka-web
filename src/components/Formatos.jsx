import { useCallback, useEffect, useRef, useState } from 'react';
import { FORMATOS, TAPAS, MADERAS, medidas, moneda, num } from '../data/catalogo.js';
import { prefersReducedMotion } from '../hooks/motion.js';

/* 01 / Los formatos: la segunda sección de la página. Un ambiente 3D (three.js, src/lib/escena3d.js) con los
   cuatro muebles. Con GSAP ScrollTrigger la sección se fija y el scroll cuenta la historia: la cámara entra al
   ambiente, los muebles aparecen uno a uno y después se recorren los cuatro formatos con su ficha.
   En cualquier momento se puede pasar el mouse o tocar un mueble para verlo. Con "reducir movimiento" no hay
   fijado ni recorrido: queda la escena armada e interactiva. Estilos: .f3 / .fmt en styles/diseno.css. */

const INTRO = 0.16;                  // tramo del scroll para la entrada
const TRAMO = 0.19;                  // tramo por formato
const FINAL = INTRO + TRAMO * 4;     // después: vista general
const PARADAS = [0, ...FORMATOS.map((_, i) => INTRO + TRAMO * (i + 0.5)), 1];

/* El 3D y el recorrido fijado son solo para compu (pantalla ancha + mouse): en celulares y tablets
   no se descarga three.js ni se fija la sección; queda la imagen del ambiente con la lista y la ficha. */
const COMPU = '(min-width: 901px) and (hover: hover) and (pointer: fine)';
const esCompu = () => typeof window !== 'undefined' && window.matchMedia(COMPU).matches;

function hayWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export default function Formatos() {
  const [paso, setPaso] = useState(-1);          // formato que muestra el recorrido (-1 = ninguno)
  const [elegido, setElegido] = useState();      // elección del usuario: undefined = seguir el recorrido, null = ninguno
  const [sobre, setSobre] = useState(null);
  const [listo, setListo] = useState(false);
  const [luz, setLuz] = useState(false);          // ambiente de noche con la tapa iluminada y las lámparas prendidas
  const [tapa, setTapa] = useState(null);         // madera de la tapa del doble superior (id de MADERAS) o null = sin tapa
  const tour = paso >= 0 && paso < FORMATOS.length ? FORMATOS[paso].id : null;
  const sel = elegido === undefined ? tour : elegido;
  const activo = sobre || sel;
  const f = FORMATOS.find((x) => x.id === activo);

  const seccion = useRef(null), caja = useRef(null), lienzo = useRef(null), escena = useRef(null), puntos = useRef({});
  /* Correcciones 1.2: los cuatro formatos se ven desde que se entra a la sección (sin la entrada con el ambiente vacío). */
  const introT = useRef(1), tHover = useRef(0);

  /* Hover con un margen al soltar: pasar de un mueble a su número (o entre huecos) no lo hace parpadear. */
  const hover = useCallback((id) => {
    clearTimeout(tHover.current);
    if (id) setSobre(id); else tHover.current = setTimeout(() => setSobre(null), 160);
  }, []);
  const elegir = (id) => setElegido(sel === id ? null : id);

  /* Carga diferida del 3D (three.js va en su propio archivo): import() cuando la sección se acerca. */
  useEffect(() => {
    const el = caja.current;
    if (!el || !esCompu() || !hayWebGL()) return;
    let vivo = true, io;
    const cargar = () => {
      io && io.disconnect();
      import('../lib/escena3d.js').then(({ crearEscena }) => {
        if (!vivo || !lienzo.current) return;
        escena.current = crearEscena(lienzo.current, {
          onHover: hover,
          onSelect: (id) => setElegido(id),
          puntos: puntos.current,
          reducido: prefersReducedMotion(),
        });
        escena.current.intro(introT.current, true);
        setListo(true);
      }).catch(() => {});
    };
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) cargar(); }, { rootMargin: '1000px 0px' });
      io.observe(el);
    } else cargar();
    return () => { vivo = false; io && io.disconnect(); clearTimeout(tHover.current); escena.current && escena.current.destruir(); escena.current = null; };
  }, [hover]);

  /* Scroll con GSAP: fijado + entrada + recorrido por los cuatro formatos (con imán en cada parada). */
  useEffect(() => {
    const sec = seccion.current;
    if (!sec) return;
    const avanzar = (p) => {
      sec.style.setProperty('--avance', Math.min(1, Math.max(0, (p - INTRO) / (FINAL - INTRO))).toFixed(4));
      const n = p < INTRO ? -1 : p >= FINAL ? FORMATOS.length : Math.floor((p - INTRO) / TRAMO);
      setPaso((prev) => (prev === n ? prev : n));
    };
    /* Sin recorrido (celular, tablet o "reducir movimiento"): todo a la vista, se elige tocando, y GSAP ni se descarga. */
    if (!esCompu() || prefersReducedMotion()) { avanzar(1); return; }
    let vivo = true, ctx, refrescar;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ default: gsap }, { ScrollTrigger }]) => {
      if (!vivo) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const nav = () => document.querySelector('.nav')?.offsetHeight || 64;
        gsap.from('.f3__cab > *', { y: 34, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: sec, start: 'top 80%' } });
        gsap.fromTo(caja.current, { clipPath: 'inset(7% 5% 7% 5% round 22px)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: () => `top ${nav()}px`, scrub: true },
        });
        ScrollTrigger.create({
          trigger: sec, start: () => `top ${nav()}px`, end: '+=320%', pin: true, anticipatePin: 1, invalidateOnRefresh: true,
          snap: { snapTo: PARADAS, duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' },
          onUpdate: (s) => avanzar(s.progress),
          onRefresh: (s) => avanzar(s.progress),
        });
      }, sec);
      refrescar = () => ScrollTrigger.refresh();
      if (document.readyState === 'complete') refrescar(); else window.addEventListener('load', refrescar);
    }).catch(() => avanzar(1));
    return () => { vivo = false; refrescar && window.removeEventListener('load', refrescar); ctx && ctx.revert(); };
  }, []);

  /* Al pasar a otra parada del recorrido se olvida la elección manual. */
  useEffect(() => { setElegido(undefined); }, [paso]);
  useEffect(() => { escena.current && escena.current.estado(activo, sel); }, [activo, sel, listo]);
  useEffect(() => { escena.current && escena.current.luz(luz); }, [luz, listo]);
  useEffect(() => { escena.current && escena.current.tapa(tapa); }, [tapa, listo]);
  /* La iluminación va en la tapa: prender la luz sin tapa pone kiri; quitar la tapa apaga la luz. */
  const alternarLuz = () => { if (!luz && !tapa) setTapa(MADERAS[0].id); setLuz(!luz); };
  const elegirTapa = (id) => { setTapa(id); if (!id) setLuz(false); };
  /* La luz es solo del doble superior (Correcciones 1.2): al pasar a otro formato se apaga. */
  const conLuz = activo === 'doble_superior';
  useEffect(() => { if (!conLuz) setLuz(false); }, [conLuz]);

  /* En celular la lista es una fila con scroll: se corre sola para mostrar el formato activo. */
  useEffect(() => {
    const li = seccion.current && seccion.current.querySelector('.f3__lista button.on');
    const fila = li && li.closest('.f3__lista');
    if (fila && fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: li.offsetLeft - 24, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [activo]);

  const m = f && medidas(f);
  const sin3D = !esCompu();   // celular / tablet: imagen fija, se elige desde la lista

  return (
    <section id="formatos" className="f3" ref={seccion} aria-labelledby="h-formatos" onKeyDown={(e) => { if (e.key === 'Escape') setElegido(null); }}>
      <div className="f3__panel">
        <div className="f3__cab">
          <p className="f3__etq">03 / Los formatos</p>
          <h2 id="h-formatos"><span>Cuatro formatos.</span> Una sola idea.</h2>
        </div>

        <ol className="f3__lista" aria-label="Formatos">
          {FORMATOS.map((x, n) => {
            const mx = medidas(x);
            return (
              <li key={x.id}>
                <button type="button" className={activo === x.id ? 'on' : ''} aria-pressed={sel === x.id} aria-controls="fmt-ficha"
                  onMouseEnter={() => hover(x.id)} onMouseLeave={() => hover(null)} onClick={() => elegir(x.id)}>
                  <i>{String(n + 1).padStart(2, '0')}</i>
                  <b>{x.nombre}</b>
                  <span>{num(mx.W)} × {num(mx.H)} cm</span>
                </button>
              </li>
            );
          })}
          <li className="f3__barra" aria-hidden="true"><span /></li>
        </ol>

        <div id="fmt-ficha" className="f3__ficha" aria-live="polite">
          {f ? (
            <div className="fmt__datos" key={f.id}>
              <div className="fmt__tit"><b>{f.nombre}</b><span>{f.comp} · {f.uso}</span></div>
              <dl>
                <div><dt>Medidas</dt><dd>{num(m.W)} × {num(m.H)} cm</dd></div>
                <div><dt>Desde</dt><dd>{moneda(f.precio)}</dd></div>
                <div className="fmt__tapa"><dt>Tapa de madera</dt><dd>{f.tapas.length ? 'Opcional' + (f.tapas.includes('iluminada') ? ', con o sin ' + TAPAS.iluminada.nombre.toLowerCase() : '') : 'No lleva'}</dd></div>
              </dl>
              <a className="fmt__ir" href={'#configurador/f=' + f.id}>Configurar este formato <span aria-hidden="true">→</span></a>
            </div>
          ) : (
            <p className="fmt__ayuda">Dos módulos de 90 × 90 cm, A y B, que se combinan en cuatro formatos. {sin3D ? 'Elegí uno de la lista' : 'Tocá un mueble'} para ver sus medidas y precio.</p>
          )}
        </div>
      </div>

      <div className={'f3__escena fmt__escena' + (listo ? ' listo' : '')} ref={caja}>
        <img className="fmt__poster" src="assets/formatos-render.jpg" width="1600" height="900" loading="lazy" decoding="async"
          alt="Ambiente con los cuatro formatos de la iblioteka: doble superior sobre un escritorio, cuádruple, doble vertical y doble inferior con tapa de madera." />
        <div className="fmt__3d" ref={lienzo} />
        {listo && conLuz && (
          <div className="fmt__ctrl">
            <button type="button" className={'fmt__luz' + (luz ? ' on' : '')} aria-pressed={luz} onClick={alternarLuz}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" /></svg>
              <span>{luz ? 'Apagar la luz' : 'Encender la luz'}</span>
            </button>
            <div className="fmt__maderas" role="group" aria-label="Tapa de madera">
              {[{ id: null, nombre: 'Sin tapa' }, ...MADERAS].map((m, i) => (
                <button key={m.id || 'no'} type="button" className={'fmt__mad' + (m.id ? '' : ' fmt__mad--no') + (tapa === m.id ? ' on' : '')}
                  style={{ '--c': m.muestra, '--k': i }} aria-pressed={tapa === m.id} aria-label={m.id ? 'Tapa de ' + m.nombre : 'Sin tapa'}
                  onClick={() => elegirTapa(m.id)}>
                  <span className="fmt__mad-nombre" aria-hidden="true">{m.nombre}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {listo && FORMATOS.map((x, n) => (
          <button key={x.id} type="button" ref={(b) => { if (b) puntos.current[x.id] = b; }} className={'fmt__punto' + (activo === x.id ? ' on' : '')}
            aria-pressed={sel === x.id} aria-controls="fmt-ficha" aria-label={`${x.nombre}: ver medidas y precio`}
            onMouseEnter={() => hover(x.id)} onMouseLeave={() => hover(null)} onClick={() => elegir(x.id)}>
            {n + 1}<span className="fmt__nombre" aria-hidden="true">{x.nombre}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

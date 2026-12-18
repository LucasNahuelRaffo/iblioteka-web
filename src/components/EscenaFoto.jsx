import { useEffect, useRef, useState } from 'react';
import { FORMATOS, MADERAS, medidas } from '../data/catalogo.js';

/* Vista del configurador con fotos reales, por capas: la pared elegida de fondo (assets/cfg/pared-*.webp), el mueble
   recortado de las fotos de producto (C1/C2), la tapa de madera recortada de C3/C4/C5, el elástico y la luz.
   Todo se ubica en centímetros reales sobre la foto de la pared: en el plano de la pared hay 3,9 px de foto por cm
   (medido con la mesa: 75 cm de alto) y la línea piso-pared está en y = 1307. Una "cámara" (escala + traslado)
   encuadra el formato elegido y se mueve con transición al cambiarlo. Estilos: .ef-* en styles/diseno.css.

   Para que no se note el montaje:
   - Al cambiar de pared entra la escena entera (foto + mueble con su tono y su sombra), como si fuera otra foto.
   - Los cuatro muebles y las dos fotos de la pared (con mesa / vacía) quedan cargados: cambiar de formato es un
     fundido sincronizado, sin esperar descargas.
   - La luz de la pared (el sol de la ventana) sigue sobre el mueble: una copia desenfocada de la foto, en luz suave.
   Los assets se generan con un script de Python a partir de las fotos originales de las paredes (locales, en src/Version-update/update 1.2/paredes, fuera de git) y las fotos C1–C5. */

const FOTO_W = 2336, FOTO_H = 1752;
const PX = 3.9;              // px de foto por cm, en el plano de la pared
const PISO = 1307;           // y de la línea piso-pared
const CX = 1168;             // centro horizontal de la pared
const MESA_Y = 1090;         // tablero de la mesa (foto "con objetos")
const COLGANTE = { x: 563, y: 398 };   // boca de la lámpara colgante (igual en las ocho fotos)
/* base: altura del borde inferior del mueble (cm). El doble superior va sobre la mesa de la foto "con objetos". */
const UBIC = {
  doble_superior: { base: 105, fondo: 'objetos' },
  cuadruple: { base: 35, fondo: 'vacio' },
  doble_vertical: { base: 35, fondo: 'vacio' },
  doble_inferior: { base: 15, fondo: 'vacio' },
};
/* Paredes con foto de noche propia (mismo encuadre que la de día "con objetos", verificado por correlación de bordes).
   Las que no la tienen simulan la noche con la viñeta y la lámpara dibujadas. */
const NOCHE = { ceniza: true, kiri: true, ladrillo: true };
const VUELO = 5.3, TAPA_ALTO = 3;   // tapa: canto de 3 cm, sobresale 5,3 cm por lado (medido en C3–C5)
/* Ajuste de tono del mueble para que se asiente en cada pared (las fotos de producto son de estudio, más blancas). */
const TONO = {
  blanco: 'brightness(.98)',
  ceniza: 'brightness(.95) sepia(.04)',
  kiri: 'brightness(.97) sepia(.07)',
  ladrillo: 'brightness(.9) sepia(.1)',
};

/* Geometría de cada formato en px de la foto. */
const GEO = Object.fromEntries(FORMATOS.map((f) => {
  const u = UBIC[f.id], d = medidas(f);
  const w = d.W * PX, h = d.H * PX, x0 = CX - w / 2, y0 = PISO - (u.base + d.H) * PX;
  const tapaW = (d.W + VUELO * 2) * PX, tapaH = TAPA_ALTO * PX;
  return [f.id, { f, u, w, h, x0, y0, tapaW, tapaH, tapaY: y0 - tapaH, tapa: f.tapas.length > 0 }];
}));

const srcPared = (id, fondo, ancho) => `assets/cfg/pared-${id}-${fondo}-${ancho}.webp`;

/* Una escena completa para una pared: las dos fotos (con mesa / vacía), los cuatro muebles y las luces. */
function Escena({ pared, activo, conTapa, maderaId, ilum, el, ancho, onLista }) {
  const fondo = GEO[activo].u.fondo;
  const [cargada, setCargada] = useState({});
  const listo = (v) => () => { setCargada((c) => ({ ...c, [v]: true })); if (v === fondo) onLista(); };
  /* La foto que no se usa se pide recién cuando la activa terminó de cargar (no compite con ella). */
  const fondos = ['objetos', 'vacio'].filter((v) => v === fondo || cargada[fondo] || cargada[v]);
  /* Si la foto nueva todavía no llegó, sigue a la vista la anterior. */
  const visible = (v) => (cargada[fondo] ? v === fondo : v !== fondo && cargada[v]);
  const g = GEO[activo];
  const srcActiva = srcPared(pared.id, fondo, ancho);
  /* Foto de noche: solo para el doble superior (el único con iluminación). Se pide al prender la luz o, de antemano,
     cuando ya cargó la de día, para que el cambio sea instantáneo. */
  const fotoNoche = !!NOCHE[pared.id] && fondo === 'objetos';
  const pideNoche = fotoNoche && (ilum || cargada.objetos);

  return (
    <>
      {fondos.map((v) => (
        <img key={v} className={'ef__fondo' + (visible(v) ? ' on' : '')} src={srcPared(pared.id, v, ancho)} alt="" draggable="false" decoding="async" onLoad={listo(v)} />
      ))}

      {pideNoche && (
        <img className={'ef__fondo ef__fondo--noche' + (ilum && cargada.noche ? ' on' : '')} src={srcPared(pared.id, 'noche', ancho)} alt="" draggable="false" decoding="async"
          onLoad={() => setCargada((c) => ({ ...c, noche: true }))} />
      )}

      {/* Noche: viñeta multiplicada (más oscuro lejos del mueble) + lámpara colgante + baño de la tira LED.
          Con foto de noche la viñeta es suave y la lámpara ya viene encendida en la foto. */}
      <div className={'ef__noche' + (fotoNoche ? ' suave' : '') + (ilum ? ' on' : '')} style={{ '--cx': `${(CX / FOTO_W) * 100}%`, '--cy': `${((g.y0 + g.h * 0.8) / FOTO_H) * 100}%` }} />
      {!fotoNoche && <div className={'ef__colgante' + (ilum ? ' on' : '')} style={{ left: COLGANTE.x - 360, top: COLGANTE.y - 60, width: 720, height: 900 }} />}
      <div className={'ef__bano' + (ilum ? ' on' : '')} style={{ left: g.x0 - 40 * PX, top: g.tapaY - 20 * PX, width: g.w + 80 * PX, height: MESA_Y - g.tapaY + 20 * PX + 40, '--y': `${20 * PX}px` }} />
      <div className={'ef__charco' + (ilum ? ' on' : '')} style={{ left: g.x0 - 10 * PX, top: MESA_Y - 45, width: g.w + 20 * PX, height: 120 }} />

      {FORMATOS.map(({ id }) => {
        const m = GEO[id], on = id === activo, src = `assets/cfg/cuerpo-${id}.webp`;
        return (
          <div key={id} className={'ef__mueble' + (on ? ' on' : '')}
            style={{ left: m.x0, top: m.y0, width: m.w, height: m.h, filter: `${TONO[pared.id] || 'none'} drop-shadow(0 0 ${0.4 * PX}px rgba(30,22,14,.35)) drop-shadow(${3 * PX}px ${5 * PX}px ${6 * PX}px rgba(45,32,20,.28))` }}>
            <img className={'ef__cuerpo' + (on && ilum ? ' noche' : '')} src={src} alt="" draggable="false" decoding="async" />
            {/* la luz de la pared (sol de la ventana) sigue sobre el mueble */}
            <span className={'ef__sol' + (on && ilum ? '' : ' on')} style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }}>
              <img src={srcActiva} alt="" draggable="false" style={{ left: -m.x0, top: -m.y0 }} />
            </span>
            {/* elástico: banda al frente de cada fila de módulos (ubicación ilustrativa, a confirmar por IK) */}
            {Array.from({ length: m.f.filas }, (_, r) => (
              <span key={r} className={'ef__elastico' + (el ? ' on' : '')} style={{ top: (r * 91.2 + 44) * PX, height: 2.4 * PX, background: el ? el.color : 'transparent' }} />
            ))}
            {m.tapa && <span className={'ef__brillo' + (on && ilum ? ' on' : '')} style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }} />}
          </div>
        );
      })}

      {FORMATOS.filter(({ id }) => GEO[id].tapa).map(({ id }) => {
        const m = GEO[id], on = id === activo;
        return MADERAS.map((md) => (
          <img key={id + md.id} className={'ef__tapa' + (on && conTapa && maderaId === md.id ? ' on' : '') + (on && ilum ? ' noche' : '')} src={`assets/cfg/tapa-${md.id}.webp`} alt="" draggable="false"
            style={{ left: CX - m.tapaW / 2, top: m.tapaY, width: m.tapaW, height: m.tapaH, filter: TONO[pared.id] || 'none' }} />
        ));
      })}
      {g.tapa && <span className={'ef__led' + (ilum ? ' on' : '')} style={{ left: g.x0 + 3 * PX, top: g.tapaY + g.tapaH - 0.3 * PX, width: g.w - 6 * PX, height: 0.8 * PX }} />}
    </>
  );
}

export default function EscenaFoto({ f, conTapa, maderaId, ilum, el, pared, aria }) {
  const caja = useRef(null);
  const [cam, setCam] = useState(null);
  const [anim, setAnim] = useState(false);
  const g = GEO[f.id] || GEO.cuadruple;

  /* Cámara: el mueble ocupa ~60 % del ancho o ~66 % del alto del escenario, sin dejar ver el borde de la foto. */
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const calc = () => {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H) return;
      const bx0 = g.x0 - 12 * PX, bx1 = g.x0 + g.w + 12 * PX;
      const by0 = (g.tapa ? g.tapaY : g.y0) - 10 * PX;
      const by1 = f.id === 'doble_superior' ? 1135 : g.y0 + g.h + 14 * PX;   // el doble superior muestra la mesa
      const fh = H < 500 ? 0.82 : 0.66;   // escenario bajo (celular): el mueble usa más alto
      let s = Math.min((W * 0.6) / (bx1 - bx0), (H * fh) / (by1 - by0));
      s = Math.max(s, W / FOTO_W, H / FOTO_H);
      const tx = Math.min(0, Math.max(W - FOTO_W * s, W / 2 - ((bx0 + bx1) / 2) * s));
      const ty = Math.min(0, Math.max(H - FOTO_H * s, H * 0.56 - ((by0 + by1) / 2) * s));
      setCam({ s, tx, ty });
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [f.id, g]);
  /* Sin transición en el primer encuadre: recién después la cámara se mueve suave al cambiar de formato. */
  useEffect(() => { if (cam && !anim) { const t = requestAnimationFrame(() => setAnim(true)); return () => cancelAnimationFrame(t); } }, [cam, anim]);

  /* Fondo: la versión de 1280 px alcanza mientras la foto no se vea más ancha que eso en pantalla.
     Se decide una vez (con el primer encuadre) para no volver a descargar al cambiar de formato. */
  const ancho = useRef(0);
  if (cam && !ancho.current) ancho.current = cam.s * FOTO_W * (window.devicePixelRatio || 1) > 1400 ? 2336 : 1280;

  /* Escenas por pared: la nueva se apila encima y entra con un fundido recién cuando su foto cargó. */
  const [capas, setCapas] = useState([{ pared, k: 0, lista: true }]);
  useEffect(() => {
    setCapas((cs) => (cs[cs.length - 1].pared.id === pared.id ? cs : [...cs.slice(-1), { pared, k: cs[cs.length - 1].k + 1, lista: false }]));
  }, [pared]);
  const ultima = capas.length - 1;

  return (
    <div className="ef" ref={caja} role="img" aria-label={aria}>
      <div className={'ef__mundo' + (anim ? ' anim' : '')} style={cam ? { transform: `translate3d(${cam.tx}px, ${cam.ty}px, 0) scale(${cam.s})` } : { visibility: 'hidden' }}>
        {cam && capas.map((c, n) => (
          <div key={c.k} className={'ef__capa' + (n === ultima && n > 0 ? (c.lista ? ' entra' : ' espera') : '')}
            onAnimationEnd={n === ultima ? (e) => { if (e.target === e.currentTarget) setCapas((cs) => cs.slice(-1)); } : undefined}>
            <Escena pared={c.pared} activo={f.id} conTapa={conTapa} maderaId={maderaId} ilum={ilum} el={el} ancho={ancho.current}
              onLista={() => { if (!c.lista) setCapas((cs) => cs.map((x) => (x.k === c.k ? { ...x, lista: true } : x))); }} />
          </div>
        ))}
      </div>
    </div>
  );
}

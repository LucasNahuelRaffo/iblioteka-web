import { useEffect, useState } from 'react';

const PH = [
  { src: 'assets/G1-living.jpg', alt: 'iblioteka cuádruple en un living luminoso, sobre un sofá de bouclé y una mesa de travertino', label: 'Living · Cuádruple', pos: 'center 40%' },
  { src: 'assets/G2-escritorio.jpg', alt: 'iblioteka doble superior sobre un escritorio de roble, con carpetas kraft y libros', label: 'Estudio · Doble superior', pos: 'center 40%' },
  { src: 'assets/G3-recibidor.jpg', alt: 'iblioteka doble inferior con tapa de madera curva, como aparador en un recibidor', label: 'Recibidor · Doble inferior', pos: 'center 55%' },
  { src: 'assets/G4-lectura.jpg', alt: 'iblioteka doble vertical junto a un sillón de cuero en un rincón de lectura', label: 'Lectura · Doble vertical', pos: 'center 45%' },
  { src: 'assets/G5-comedor.jpg', alt: 'iblioteka cuádruple con cerámicas de terracota en un comedor, con luz de tarde y una mesa redonda de roble', label: 'Comedor · Cuádruple', pos: 'center 40%' },
  { src: 'assets/G6-separados.jpg', alt: 'Tres módulos de iblioteka colgados por separado en diagonal sobre una pared blanca, con un banco de roble debajo', label: 'Módulos separados', pos: 'center 45%' },
  { src: 'assets/ambiente-pasillo.jpg', alt: 'Showroom con varios formatos de iblioteka: cuádruple, doble inferior como aparador y doble vertical', label: 'Showroom · Varios formatos', pos: 'center 55%' },
  { src: 'assets/quad-libros.jpg', alt: 'iblioteka cuádruple con libros y objetos', label: 'Cuádruple con libros', pos: 'center 40%' },
];
const PAGES = Math.ceil(PH.length / 2);

const h2 = { margin: 0, fontSize: 'clamp(44px, 6.4vw, 96px)', fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 0.95, textWrap: 'balance' };
const accent = { color: '#8C8C8C' };
/* Alto de las fotos: 3/4 como máximo, pero nunca más alto que la pantalla visible (en laptops entran enteras). */
const photoBox = { position: 'relative', borderRadius: 30, overflow: 'hidden', aspectRatio: '3 / 4', maxHeight: 'max(420px, calc(100svh - var(--alto-nav) - 56px))', width: '100%', background: '#EDEDED' };
const pill = { position: 'absolute', left: 20, bottom: 20, display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(245,245,245,0.92)', padding: '10px 16px', borderRadius: 999 };
const arrowBtn = { width: 48, height: 48, borderRadius: '50%', border: 'none', fontSize: 18, cursor: 'pointer' };

/* Cambio de foto con fundido: la nueva se apila encima y entra (opacidad + leve zoom) recién cuando terminó de cargar;
   al terminar la animación se descarta la anterior. Así no hay saltos ni cuadros en blanco. */
const fotoStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
function Photo({ p }) {
  const [capas, setCapas] = useState([{ ...p, k: 0, lista: true }]);
  useEffect(() => {
    setCapas((cs) => (cs[cs.length - 1].src === p.src ? cs : [...cs.slice(-1), { ...p, k: cs[cs.length - 1].k + 1, lista: false }]));
  }, [p]);
  const ultima = capas.length - 1;
  return capas.map((c, n) => (
    <img key={c.k} src={c.src} alt={n === ultima ? c.alt : ''} aria-hidden={n !== ultima || undefined} loading="lazy" decoding="async"
      className={n === ultima && n > 0 ? (c.lista ? 'amb-entra' : 'amb-espera') : undefined}
      style={{ ...fotoStyle, objectPosition: c.pos }}
      onLoad={n === ultima && !c.lista ? () => setCapas((cs) => cs.map((x) => (x.k === c.k ? { ...x, lista: true } : x))) : undefined}
      onAnimationEnd={n === ultima ? () => setCapas((cs) => cs.slice(-1)) : undefined} />
  ));
}

export default function Ambientes() {
  const [page, setPage] = useState(0);
  const gi = page * 2;
  const photo = PH[gi], photo2 = PH[(gi + 1) % PH.length];
  const nextThumb = PH[((page + 1) % PAGES) * 2].src;
  const next = () => setPage((c) => (c + 1) % PAGES);
  const prev = () => setPage((c) => (c - 1 + PAGES) % PAGES);

  /* precarga las dos fotos de la página siguiente (solo esas: no baja todo el carrusel de entrada) */
  useEffect(() => {
    const n = ((page + 1) % PAGES) * 2;
    [PH[n], PH[(n + 1) % PH.length]].forEach((x) => { const im = new Image(); im.decoding = 'async'; im.src = x.src; });
  }, [page]);

  return (
    <section id="ambientes" style={{ padding: '120px 0' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 32px', display: 'flex', flexDirection: 'column', gap: 40 }}>
        <p className="rv lbl" style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#6A6A6A' }}>04 / En tu espacio</p>
        <div className="rv" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start', gap: 8, alignItems: 'flex-start', flexDirection: 'column' }}>
          <h2 style={h2}>Funcional.</h2>
          <h2 style={{ ...h2, textAlign: 'left' }}><span style={accent}>Curvas</span> que ordenan.{' '}<br />Módulos que<span style={accent}>se adaptan</span>.</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'flex-start' }}>
          <div className="rv" style={{ display: 'flex', gap: 20, alignItems: 'flex-end', flex: '1 1 280px' }}>
            <button type="button" onClick={next} aria-label="Ver la siguiente foto" style={{ all: 'unset', cursor: 'pointer', display: 'flex', gap: 18, alignItems: 'flex-end' }}>
              <span style={{ display: 'block', width: 132, height: 132, borderRadius: 16, overflow: 'hidden', background: '#EDEDED' }}><img src={nextThumb} alt="" loading="lazy" decoding="async" style={{ transition: 'opacity .4s ease',  width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="#111111" strokeWidth="1.6"><path d="M8 36L36 8M14 8h22v22" /></svg>
                Siguiente foto</span>
            </button>
          </div>
          <div className="rv" style={{ flex: '1 1 520px', display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 620 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>¿Quién dijo que una biblioteca tiene que ser una grilla recta?</p>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: '#4D4D4D' }}>La iblioteka cambia según el lugar: sobre un escritorio, como aparador, en un rincón o como pieza central de un living. Cada módulo se separa y se combina para armar la estructura que tu espacio necesita.</p>
          </div>
        </div>
        <div className="rv" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))', gap: 16 }}>
          <div style={photoBox}>
            <Photo p={photo} />
            <div style={pill}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{photo.label}</span>
            </div>
          </div>
          <div style={photoBox}>
            <Photo p={photo2} />
            <div style={pill}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{photo2.label}</span>
              <span style={{ fontSize: 13, color: '#6A6A6A' }}>{(page + 1) + ' / ' + PAGES}</span>
            </div>
            <div style={{ position: 'absolute', right: 20, bottom: 20, display: 'flex', gap: 8 }}>
              <button type="button" onClick={prev} aria-label="Foto anterior" className="btn" style={{ ...arrowBtn, background: '#F5F5F5', color: '#111111' }}>←</button>
              <button type="button" onClick={next} aria-label="Foto siguiente" className="btn" style={{ ...arrowBtn, background: '#111111', color: '#F5F5F5' }}>→</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

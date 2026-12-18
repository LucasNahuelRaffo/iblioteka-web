import { useEffect, useState } from 'react';
import FotoFundido from './FotoFundido.jsx';

/* 05 / En tu espacio: galería de a dos fotos con flechas. Etiqueta = "Formato - Aplicación" (Correcciones 1.2).
   Las 4 primeras son las pedidas por IK; las 4 siguientes quedan hasta que el estudio defina si se mantienen. */
const PH = [
  { src: 'assets/G3-recibidor.jpg', alt: 'iblioteka doble inferior con tapa de madera curva, como aparador en un recibidor', label: 'Doble inferior - Recibidor', pos: 'center 55%' },
  { src: 'assets/G4-lectura.jpg', alt: 'iblioteka doble vertical en un rincón, junto a un sillón de cuero', label: 'Doble vertical - Esquinero', pos: 'center 45%' },
  { src: 'assets/G2-escritorio.jpg', alt: 'iblioteka doble superior sobre un escritorio de roble, con carpetas kraft y libros', label: 'Doble superior - Escritorio', pos: 'center 40%' },
  { src: 'assets/G1-living.jpg', alt: 'iblioteka cuádruple en un living luminoso, sobre un sofá de bouclé y una mesa de travertino', label: 'Cuádruple - Completa', pos: 'center 40%' },
  { src: 'assets/G5-comedor.jpg', alt: 'iblioteka cuádruple con cerámicas de terracota en un comedor, con luz de tarde y una mesa redonda de roble', label: 'Cuádruple - Comedor', pos: 'center 40%' },
  { src: 'assets/G6-separados.jpg', alt: 'Tres módulos de iblioteka colgados por separado en diagonal sobre una pared blanca, con un banco de roble debajo', label: 'Módulos sueltos - Pared', pos: 'center 45%' },
  { src: 'assets/ambiente-pasillo.jpg', alt: 'Showroom con varios formatos de iblioteka: cuádruple, doble inferior como aparador y doble vertical', label: 'Varios formatos - Showroom', pos: 'center 55%' },
  { src: 'assets/quad-libros.jpg', alt: 'iblioteka cuádruple con libros y objetos', label: 'Cuádruple - Biblioteca', pos: 'center 40%' },
];
const PAGES = Math.ceil(PH.length / 2);

const pill = { position: 'absolute', left: 20, bottom: 20, background: 'rgba(245,245,245,0.92)', padding: '10px 16px', borderRadius: 999, fontSize: 13, fontWeight: 600 };
const arrowBtn = { width: 48, height: 48, borderRadius: '50%', border: 'none', fontSize: 18, cursor: 'pointer' };

export default function Ambientes() {
  const [page, setPage] = useState(0);
  const gi = page * 2;
  const photo = PH[gi], photo2 = PH[(gi + 1) % PH.length];
  const next = () => setPage((c) => (c + 1) % PAGES);
  const prev = () => setPage((c) => (c - 1 + PAGES) % PAGES);

  /* precarga las dos fotos de la página siguiente (solo esas: no baja todo el carrusel de entrada) */
  useEffect(() => {
    const n = ((page + 1) % PAGES) * 2;
    [PH[n], PH[(n + 1) % PH.length]].forEach((x) => { const im = new Image(); im.decoding = 'async'; im.src = x.src; });
  }, [page]);

  /* Estilos: .amb en styles/diseno.css. En notebooks y pantallas horizontales la sección entra entera en la pantalla:
     texto a la izquierda y las dos fotos (verticales) a la derecha, con el alto de la pantalla visible. */
  return (
    <section id="ambientes" className="amb">
      <div className="sec-in amb__in">
        <div className="amb__txt">
          <div className="rv">
            <p className="sec-id">05 / En tu espacio</p>
            <h2 className="t-titulo">Funcional.{' '}<br /><span>Curvas</span> que ordenan.{' '}<br />Módulos que <span>se adaptan</span>.</h2>
          </div>
          <div className="rv amb__bajada">
            <p className="t-sub">¿Quién dijo que una biblioteca tiene que ser una grilla recta?</p>
            <p className="t-desc">La iblioteka cambia según el lugar: sobre un escritorio, como aparador, en un rincón o como pieza central de un living. Cada módulo se separa y se combina para armar la estructura que tu espacio necesita.</p>
          </div>
        </div>
        <div className="rv amb__fotos">
          <div className="amb__foto">
            <FotoFundido p={photo} />
            <span style={pill} aria-live="polite">{photo.label}</span>
          </div>
          <div className="amb__foto">
            <FotoFundido p={photo2} />
            <span style={pill} aria-live="polite">{photo2.label}</span>
            <div style={{ position: 'absolute', right: 20, bottom: 20, display: 'flex', gap: 8 }}>
              <button type="button" onClick={prev} aria-label="Fotos anteriores" className="btn" style={{ ...arrowBtn, background: '#F5F5F5', color: '#111111' }}>←</button>
              <button type="button" onClick={next} aria-label="Fotos siguientes" className="btn" style={{ ...arrowBtn, background: '#111111', color: '#F5F5F5' }}>→</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

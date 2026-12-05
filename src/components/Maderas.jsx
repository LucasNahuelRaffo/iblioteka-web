import { useEffect, useRef, useState } from 'react';
import { MADERAS, TAPAS, moneda, aHash } from '../data/catalogo.js';
import { wa } from '../config.js';

/* 06 / Maderas: las tres maderas de la tapa con sección propia. Cada card abre un popup grande (<dialog> nativo:
   foco atrapado, Escape y fondo resueltos por el navegador) con la foto, la descripción, las características,
   en qué formatos va y los precios de la tapa. Se puede pasar de una madera a otra sin cerrar.
   Los textos descriptivos son generales de cada especie: el cliente debe validarlos (ver PDF de pendientes).
   Estilos: .mad en styles/diseno.css. */
const INFO = {
  kiri: {
    nota: 'Claro, casi blanco',
    texto: 'Una madera muy liviana y de tono pálido, de veta suave y pareja. Acompaña el gris ceniza de los módulos sin competir con ellos: la tapa se lee como una línea de luz.',
    tono: 'Blanco crema', veta: 'Suave y recta', ideal: 'Ambientes claros y nórdicos',
  },
  paraiso: {
    nota: 'Cálido, con veta',
    texto: 'Tonos castaños cálidos con una veta marcada y expresiva. Es la opción que más contrasta con el gris de los módulos y le da a la tapa protagonismo de mueble.',
    tono: 'Castaño cálido', veta: 'Marcada, con dibujo', ideal: 'Livings y estudios con madera oscura',
  },
  guatambu: {
    nota: 'Crema amarillenta',
    texto: 'Una madera nativa de color crema con matices amarillos y textura fina y uniforme. Un punto medio entre la luz del kiri y la calidez del paraíso.',
    tono: 'Crema amarillento', veta: 'Fina y uniforme', ideal: 'Ambientes cálidos y luminosos',
  },
};
const FORMATOS_TAPA = [['doble_superior', 'Doble superior', 'Común o iluminada'], ['doble_inferior', 'Doble inferior', 'Común']];

export default function Maderas() {
  const [abierta, setAbierta] = useState(null);   // índice de la madera en el popup
  const dlg = useRef(null);
  const m = abierta === null ? null : MADERAS[abierta];
  const info = m && INFO[m.id];

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (abierta !== null && !d.open) d.showModal();
    if (abierta === null && d.open) d.close();
  }, [abierta]);

  const mover = (paso) => setAbierta((i) => (i + paso + MADERAS.length) % MADERAS.length);

  return (
    <section id="maderas" className="mad" aria-labelledby="h-maderas">
      <div className="mad__cab rv">
        <div>
          <p className="mad__etq lbl">06 / Maderas</p>
          <h2 id="h-maderas">Tres maderas <span>para la tapa.</span></h2>
        </div>
        <p className="mad__bajada">Madera enchapada laqueada, opcional para los formatos doble superior y doble inferior. Tocá una para conocerla.</p>
      </div>

      <div className="mad__grilla">
        {MADERAS.map((x, i) => (
          <button key={x.id} type="button" className="mad__card rv" onClick={() => setAbierta(i)} aria-haspopup="dialog" aria-label={`${x.nombre}: ver más información`}>
            <span className="mad__foto"><img src={x.foto} alt="" loading="lazy" decoding="async" /></span>
            <span className="mad__pie">
              <i style={{ background: x.muestra }} />
              <b>{x.nombre}</b>
              <span>{INFO[x.id].nota}</span>
              <em aria-hidden="true">Ver más <span>+</span></em>
            </span>
          </button>
        ))}
      </div>

      <dialog ref={dlg} className="mad__dlg" aria-labelledby="mad-tit" onClose={() => setAbierta(null)}
        onClick={(e) => { if (e.target === dlg.current) setAbierta(null); }}>
        {m && (<>
          {/* muestra de color: fuera de la caja para poder asomar por la esquina del popup */}
          <span className="mad__muestra" style={{ background: m.muestra }} aria-hidden="true" />
          <div className="mad__caja" key={m.id}>
            <div className="mad__img">
              <img src={m.foto} alt={`iblioteka doble superior con tapa de ${m.nombre.toLowerCase()}`} />
            </div>
            <div className="mad__det">
              <div className="mad__arriba">
                <p className="mad__etq">Madera {abierta + 1} de {MADERAS.length}</p>
                <button type="button" className="mad__x" onClick={() => setAbierta(null)} aria-label="Cerrar" autoFocus>✕</button>
              </div>
              <h3 id="mad-tit">{m.nombre}</h3>
              <p className="mad__nota">{info.nota}</p>
              <p className="mad__texto">{info.texto}</p>
              <dl className="mad__datos">
                <div><dt>Tono</dt><dd>{info.tono}</dd></div>
                <div><dt>Veta</dt><dd>{info.veta}</dd></div>
                <div><dt>Terminación</dt><dd>Enchapada laqueada</dd></div>
                <div><dt>Ideal para</dt><dd>{info.ideal}</dd></div>
              </dl>
              <div className="mad__bloque">
                <p className="mad__sub">Disponible en</p>
                <ul className="mad__formatos">
                  {FORMATOS_TAPA.map(([id, n, tapas]) => <li key={id}><b>{n}</b><span>{tapas}</span></li>)}
                </ul>
              </div>
              <div className="mad__bloque">
                <p className="mad__sub">Precio de la tapa</p>
                <ul className="mad__precios">
                  {Object.entries(TAPAS).map(([id, t]) => (
                    <li key={id}><span>{t.nombre}</span><b>+ {moneda(t.adicional)}</b>{t.estado !== 'confirmado' && <em>provisorio</em>}</li>
                  ))}
                </ul>
              </div>
              <div className="mad__acciones">
                <a className="boton" href={aHash({ f: 'doble_superior', t: 'comun', m: m.id })} onClick={() => setAbierta(null)}>
                  <span>Configurar con {m.nombre}</span><span aria-hidden="true">→</span>
                </a>
                <a className="boton boton--contorno" href={wa(`¡Hola! Quiero consultar por la tapa de ${m.nombre} para la iblioteka.`)} target="_blank" rel="noopener">Consultar</a>
              </div>
              <div className="mad__nav">
                <button type="button" onClick={() => mover(-1)} aria-label="Madera anterior">← {MADERAS[(abierta + MADERAS.length - 1) % MADERAS.length].nombre}</button>
                <button type="button" onClick={() => mover(1)} aria-label="Madera siguiente">{MADERAS[(abierta + 1) % MADERAS.length].nombre} →</button>
              </div>
            </div>
          </div>
        </>)}
      </dialog>
    </section>
  );
}

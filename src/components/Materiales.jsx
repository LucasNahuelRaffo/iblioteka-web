import { useEffect, useRef } from 'react';
import { MADERAS, ELASTICOS, ELASTICO, TAPAS, moneda, aHash } from '../data/catalogo.js';
import { wa } from '../config.js';

/* Pop-ups de materiales (6.3): madera de la tapa y elástico. <dialog> nativo: foco atrapado, Escape y fondo
   resueltos por el navegador. Se puede pasar de una opción a otra sin cerrar. Estilos: .mad__* en diseno.css.
   Los textos de cada madera son generales de la especie: IK debe validarlos (PDF de pendientes). */

export const INFO_MADERA = {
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
const FORMATOS_TAPA = [['doble_superior', 'Doble superior', 'Con o sin iluminación'], ['doble_inferior', 'Doble inferior', 'Sin iluminación']];

/* Caja común de los pop-ups: abre/cierra el <dialog> según `abierto` y cierra al tocar el fondo. */
function Dialogo({ abierto, onClose, tituloId, muestra, children }) {
  const dlg = useRef(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);
  return (
    <dialog ref={dlg} className="mad__dlg" aria-labelledby={tituloId} onClose={onClose}
      onClick={(e) => { if (e.target === dlg.current) onClose(); }}>
      {abierto && (<>
        {muestra && <span className="mad__muestra" style={{ background: muestra }} aria-hidden="true" />}
        {children}
      </>)}
    </dialog>
  );
}

function Navegar({ lista, i, setI, que }) {
  const n = lista.length;
  return (
    <div className="mad__nav">
      <button type="button" onClick={() => setI((i + n - 1) % n)} aria-label={que + ' anterior'}>← {lista[(i + n - 1) % n].nombre}</button>
      <button type="button" onClick={() => setI((i + 1) % n)} aria-label={que + ' siguiente'}>{lista[(i + 1) % n].nombre} →</button>
    </div>
  );
}

/* i: índice en MADERAS o null (cerrado). */
export function MaderaDialog({ i, setI }) {
  const m = i === null ? null : MADERAS[i];
  const info = m && INFO_MADERA[m.id];
  const cerrar = () => setI(null);
  return (
    <Dialogo abierto={!!m} onClose={cerrar} tituloId="mad-tit" muestra={m && m.muestra}>
      {m && (
        <div className="mad__caja" key={m.id}>
          <div className="mad__img">
            <img src={m.foto} alt={`iblioteka doble superior con tapa de ${m.nombre.toLowerCase()}`} />
          </div>
          <div className="mad__det">
            <div className="mad__arriba">
              <p className="mad__etq">Madera {i + 1} de {MADERAS.length}</p>
              <button type="button" className="mad__x" onClick={cerrar} aria-label="Cerrar" autoFocus>✕</button>
            </div>
            <h3 id="mad-tit">{m.nombre}</h3>
            <p className="mad__nota">{info.nota}</p>
            <p className="mad__texto">{info.texto}</p>
            <dl className="mad__datos">
              <div><dt>Tono</dt><dd>{info.tono}</dd></div>
              <div><dt>Veta</dt><dd>{info.veta}</dd></div>
              <div><dt>Terminación</dt><dd>MDF enchapado + laca satinada</dd></div>
              <div><dt>Ideal para</dt><dd>{info.ideal}</dd></div>
            </dl>
            <div className="mad__bloque">
              <p className="mad__sub">Disponible en</p>
              <ul className="mad__formatos">
                {FORMATOS_TAPA.map(([id, n, t]) => <li key={id}><b>{n}</b><span>{t}</span></li>)}
              </ul>
            </div>
            <div className="mad__bloque">
              <p className="mad__sub">Precio de la tapa</p>
              <ul className="mad__precios">
                {Object.entries(TAPAS).map(([id, t]) => (
                  <li key={id}><span>{id === 'iluminada' ? 'Iluminación (solo doble superior)' : t.nombre}</span><b>+ {moneda(t.adicional)}</b>{t.estado !== 'confirmado' && <em>provisorio</em>}</li>
                ))}
              </ul>
            </div>
            <div className="mad__acciones">
              <a className="boton" href={aHash({ f: 'doble_superior', t: 'comun', m: m.id })} onClick={cerrar}>
                <span>Configurar con {m.nombre}</span><span aria-hidden="true">→</span>
              </a>
              <a className="boton boton--contorno" href={wa(`¡Hola! Quiero consultar por la tapa de ${m.nombre} para la iblioteka.`)} target="_blank" rel="noopener">Consultar</a>
            </div>
            <Navegar lista={MADERAS} i={i} setI={setI} que="Madera" />
          </div>
        </div>
      )}
    </Dialogo>
  );
}

/* i: índice en ELASTICOS o null. Los datos técnicos del elástico los tiene que pasar IK: quedan marcados. */
export function ElasticoDialog({ i, setI }) {
  const x = i === null ? null : ELASTICOS[i];
  const cerrar = () => setI(null);
  return (
    <Dialogo abierto={!!x} onClose={cerrar} tituloId="ela-tit" muestra={x && x.color}>
      {x && (
        <div className="mad__caja" key={x.id}>
          <div className="mad__img ela__img" style={{ '--c': x.color }} aria-hidden="true">
            <span className="ela__tira" />
          </div>
          <div className="mad__det">
            <div className="mad__arriba">
              <p className="mad__etq">Elástico {i + 1} de {ELASTICOS.length}</p>
              <button type="button" className="mad__x" onClick={cerrar} aria-label="Cerrar" autoFocus>✕</button>
            </div>
            <h3 id="ela-tit">{x.nombre}</h3>
            <p className="mad__nota">Color orientativo, a validar con el material real</p>
            <p className="mad__texto">[Descripción del elástico: material, ancho y para qué se usa en la iblioteka, a confirmar por IK.]</p>
            <dl className="mad__datos">
              <div><dt>Material</dt><dd>[A confirmar]</dd></div>
              <div><dt>Ancho</dt><dd>[A confirmar]</dd></div>
              <div><dt>Colores</dt><dd>{ELASTICOS.length} opciones</dd></div>
              <div><dt>Precio</dt><dd>{ELASTICO.precio == null ? 'A confirmar' : '+ ' + moneda(ELASTICO.precio)}</dd></div>
            </dl>
            <div className="mad__bloque">
              <p className="mad__sub">Todos los colores</p>
              <ul className="ela__colores">
                {ELASTICOS.map((c, j) => (
                  <li key={c.id}>
                    <button type="button" className={j === i ? 'on' : ''} onClick={() => setI(j)} aria-label={c.nombre} aria-pressed={j === i} style={{ background: c.color }} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="mad__acciones">
              <a className="boton" href={aHash({ f: 'cuadruple', t: 'ninguna', el: x.id })} onClick={cerrar}>
                <span>Configurar con elástico {x.nombre.toLowerCase()}</span><span aria-hidden="true">→</span>
              </a>
              <a className="boton boton--contorno" href={wa(`¡Hola! Quiero consultar por el elástico ${x.nombre.toLowerCase()} para la iblioteka.`)} target="_blank" rel="noopener">Consultar</a>
            </div>
            <Navegar lista={ELASTICOS} i={i} setI={setI} que="Elástico" />
          </div>
        </div>
      )}
    </Dialogo>
  );
}

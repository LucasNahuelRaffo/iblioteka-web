import { useState } from 'react';
import { PlanoModulo, PlanoFormato } from './Planos.jsx';
import { MaderaDialog, ElasticoDialog, INFO_MADERA } from './Materiales.jsx';
import { FORMATOS, MADERAS, ELASTICOS, medidas, num } from '../data/catalogo.js';
import { VIDEOS, CAJA } from '../data/instructivos.js';

/* 06 / Detalles e instructivos (Correcciones 1.2): seis bloques, 17 cuadrantes.
   6.1 Módulos (2) · 6.2 Formatos (4) · 6.3 Materiales (3) · 6.4 Unboxing (2) · 6.5 Ensamble (2) · 6.6 Instalación (4).
   Absorbe las antiguas secciones Maderas (pop-up) y La caja (dentro de Unboxing). Estilos: .ins-* y .pl-* en diseno.css. */

const BLOQUES = [['modulos', 'Módulos'], ['formatos', 'Formatos'], ['materiales', 'Materiales'], ['unboxing', 'Unboxing'], ['ensamble', 'Ensamble'], ['instalacion', 'Instalación']];
const PROF = '14,4 a 40 cm';
const EXTRA_FORMATO = { cuadruple: ['Altura sugerida', '32 cm del piso a la base'] };

function Bloque({ id, n, titulo, bajada, children }) {
  return (
    <div className="ins-bloque rv" id={'det-' + id} aria-labelledby={'h-det-' + id} role="group">
      <header className="ins-bloque__cab">
        <span className="ins-n">6.{n}</span>
        <h3 id={'h-det-' + id}>{titulo}</h3>
        {bajada && <p>{bajada}</p>}
      </header>
      {children}
    </div>
  );
}

function Datos({ filas }) {
  return (
    <dl className="ins-datos">
      {filas.map(([dt, dd]) => <div key={dt}><dt>{dt}</dt><dd>{dd}</dd></div>)}
    </dl>
  );
}

function Video({ v, grupo }) {
  return (
    <figure className="ins-video">
      <div className="ins-video__marco">
        {v.src
          ? <video controls preload="none" playsInline poster={v.poster || undefined} src={v.src} aria-label={grupo + ' · ' + v.titulo} />
          : <div className="ins-video__ph"><span className="ins-play" aria-hidden="true" /><span>Video próximamente</span></div>}
      </div>
      <figcaption><span>{grupo}</span><b>{v.titulo}</b></figcaption>
    </figure>
  );
}

export default function Detalles() {
  const [madera, setMadera] = useState(null);
  const [elastico, setElastico] = useState(null);

  return (
    <section id="detalles" className="ins" aria-labelledby="h-detalles">
      <div className="sec-in">
        <div className="ins-cab rv">
          <div>
            <p className="sec-id sec-id--claro">06 / Detalles e instructivos</p>
            <h2 id="h-detalles" className="t-titulo"><span>Pensada</span> al detalle.</h2>
          </div>
          <nav className="ins-indice" aria-label="Bloques de detalles e instructivos">
            {BLOQUES.map(([id, n], i) => <a key={id} href={'#det-' + id} style={{ '--k': i }}><span>6.{i + 1}</span>{n}</a>)}
          </nav>
        </div>

        <Bloque id="modulos" n={1} titulo="Módulos" bajada="Dos módulos de 90 × 90 cm: B es el espejo de A. Cada uno funciona solo o combinado.">
          <div className="ins-grilla ins-grilla--2">
            {['A', 'B'].map((t) => (
              <article key={t} className="ins-card">
                <header className="ins-card__cab"><b>Módulo {t}</b><span>90 × 90 cm</span></header>
                <PlanoModulo tipo={t} />
                <Datos filas={[
                  ['Medidas', '90 × 90 cm'],
                  ['Profundidad', PROF],
                  ['Placas', 'Melamina de 12 mm, base MDF'],
                  ['Huecos', '16, en grilla curva de 4 × 4'],
                ]} />
              </article>
            ))}
          </div>
          <p className="ins-nota">Dibujos de referencia hechos a partir de fotos del producto; el perfil es aproximado.</p>
        </Bloque>

        <Bloque id="formatos" n={2} titulo="Formatos" bajada="Los cuatro formatos, dibujados a la misma escala. La letra invertida indica un módulo girado 180°.">
          <div className="ins-grilla ins-grilla--4">
            {FORMATOS.map((f) => {
              const d = medidas(f);
              const extra = EXTRA_FORMATO[f.id];
              return (
                <article key={f.id} className="ins-card">
                  <header className="ins-card__cab"><b>{f.nombre}</b><span>{f.comp}</span></header>
                  <PlanoFormato id={f.id} />
                  <Datos filas={[
                    ['Composición', f.compLarga],
                    ['Medidas', num(d.W) + ' × ' + num(d.H) + ' cm'],
                    ['Profundidad', PROF],
                    ['Tapa de madera', f.tapas.length ? (f.tapas.includes('iluminada') ? 'Opcional, con o sin iluminación' : 'Opcional') : 'No lleva'],
                    ['Uso', f.uso],
                    ...(extra ? [extra] : []),
                  ]} />
                </article>
              );
            })}
          </div>
        </Bloque>

        <Bloque id="materiales" n={3} titulo="Materiales" bajada="Tocá una madera o un color de elástico para ver más información.">
          <div className="ins-grilla ins-grilla--3">
            <article className="ins-card ins-mat">
              <header className="ins-card__cab"><b>Melamina</b><span>Módulos</span></header>
              <div className="ins-mat__muestra ins-mat__muestra--melamina" aria-hidden="true" />
              <Datos filas={[['Material', 'Melamina de 12 mm, base MDF'], ['Color', 'Ceniza'], ['Cualidades', 'Alta resistencia y fácil mantenimiento']]} />
            </article>

            <article className="ins-card ins-mat">
              <header className="ins-card__cab"><b>Tapa de madera</b><span>Opcional</span></header>
              <ul className="ins-opciones">
                {MADERAS.map((m, i) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => setMadera(i)} aria-haspopup="dialog">
                      <span className="ins-opciones__foto"><img src={m.foto} alt="" loading="lazy" decoding="async" /></span>
                      <span className="ins-opciones__txt"><b>{m.nombre}</b><small>{INFO_MADERA[m.id].nota}</small></span>
                      <span className="ins-mas" aria-hidden="true">+</span>
                    </button>
                  </li>
                ))}
              </ul>
              <Datos filas={[['Terminación', 'MDF enchapado + laca satinada'], ['Formatos', 'Doble superior y doble inferior']]} />
            </article>

            <article className="ins-card ins-mat">
              <header className="ins-card__cab"><b>Elástico</b><span>{ELASTICOS.length} colores</span></header>
              <ul className="ins-colores">
                {ELASTICOS.map((x, i) => (
                  <li key={x.id}>
                    <button type="button" onClick={() => setElastico(i)} aria-haspopup="dialog" aria-label={'Elástico ' + x.nombre + ': ver más información'}>
                      <span className="ins-colores__tira" style={{ background: x.color }} />
                      <small>{x.nombre}</small>
                    </button>
                  </li>
                ))}
              </ul>
              <Datos filas={[['Colores', 'Orientativos, a validar con el material'], ['Precio', 'A confirmar']]} />
            </article>
          </div>
        </Bloque>

        <Bloque id="unboxing" n={4} titulo="Unboxing" bajada={`Cada módulo llega protegido en su propia caja de madera de ${CAJA.medida}, pensada para reutilizarse.`}>
          <ul className="ins-caja" aria-label="Incluido en la caja">
            {CAJA.incluye.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <div className="ins-grilla ins-grilla--2">
            {VIDEOS.unboxing.map((v) => <Video key={v.id} v={v} grupo="Unboxing" />)}
          </div>
        </Bloque>

        <Bloque id="ensamble" n={5} titulo="Ensamble" bajada="Paso a paso para armar cada módulo.">
          <div className="ins-grilla ins-grilla--2">
            {VIDEOS.ensamble.map((v) => <Video key={v.id} v={v} grupo="Ensamble" />)}
          </div>
        </Bloque>

        <Bloque id="instalacion" n={6} titulo="Instalación" bajada="Cómo colgar cada formato en la pared.">
          <div className="ins-grilla ins-grilla--4">
            {VIDEOS.instalacion.map((v) => <Video key={v.id} v={v} grupo="Instalación" />)}
          </div>
        </Bloque>
      </div>

      <MaderaDialog i={madera} setI={setMadera} />
      <ElasticoDialog i={elastico} setI={setElastico} />
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import EscenaFoto from './EscenaFoto.jsx';
import { wa } from '../config.js';
import {
  FORMATOS, TAPAS, MADERAS, PAREDES, ELASTICOS, TEXTOS,
  formato, madera, elastico, pared as getPared, moneda, num, medidas, sanitizar, calcular, mensaje, aHash, deHash,
} from '../data/catalogo.js';

/* Configurador (Correcciones 1.2): pasos numerados — 1 Formato, 2 Tapa de madera, 3 Iluminación, 4 Elástico, 5 Pared.
   Tapa, iluminación y elástico son opciones independientes; la iluminación va integrada en la tapa (solo doble superior). */

/* Muestras de pared del panel: un trozo de la foto de cada pared. */
const fondoMuestra = (p) => `url(assets/cfg/muestra-${p.id}.webp) center / cover, ${p.pared}`;

/* Estado inicial: lo que venga en la URL (#configurador/f=…&t=…&m=…&e=…), validado. */
function estadoInicial() {
  const h = typeof window !== 'undefined' ? deHash(window.location.hash) : null;
  return sanitizar(h || { f: 'cuadruple' }).e;
}

function IconoLuz() {
  return (
    <svg className="icono-luz" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 7h16" strokeWidth="2.4" /><path d="M8 11l-2 5M12 11v6M16 11l2 5" />
    </svg>
  );
}

function Paso({ n, children }) {
  return <legend><span className="paso" aria-hidden="true">{n}</span><span className="sr">Paso {n}: </span>{children}</legend>;
}

export default function Configurador() {
  const [e, setE] = useState(estadoInicial);
  const [paredId, setParedId] = useState('blanco');
  const [copiado, setCopiado] = useState(false);
  const tocado = useRef(false);

  const f = formato(e.f);
  const P = getPared(paredId);
  const d = medidas(f);
  const c = calcular(e);
  const medidaTxt = num(d.W) + ' × ' + num(d.H) + ' cm';
  const porConfirmar = c.provisorio || f.calculada;
  const el = elastico(e.el);

  const conTapa = e.t !== 'ninguna';
  const ilum = e.t === 'iluminada';
  const admiteLuz = f.tapas.includes('iluminada');

  /* ---- acciones ---- */
  const ultimaMadera = useRef(e.m || MADERAS[0].id);
  if (e.m) ultimaMadera.current = e.m;
  const cambiar = (parcial) => {
    tocado.current = true;
    setE(sanitizar({ ...e, m: e.m || ultimaMadera.current, ...parcial }).e);
  };
  /* Tapa: al sacarla se va también la iluminación. Iluminación: al sumarla se agrega la tapa. */
  const elegirTapa = (si) => cambiar({ t: si ? (ilum ? 'iluminada' : 'comun') : 'ninguna' });
  const elegirLuz = (si) => cambiar({ t: si ? 'iluminada' : (conTapa ? 'comun' : 'ninguna') });

  /* URL: solo se reescribe después de que el usuario toque algo (no ensucia el link de entrada). */
  useEffect(() => {
    if (!tocado.current) return;
    try { window.history.replaceState(null, '', aHash(e)); } catch { /* file:// */ }
  }, [e]);

  /* Si se entra (o se navega) con un link de configuración: aplicar el estado e ir al configurador. */
  useEffect(() => {
    const ir = () => {
      const sec = document.getElementById('configurador');
      if (sec) requestAnimationFrame(() => sec.scrollIntoView());
    };
    if (window.location.hash.indexOf('#configurador/') === 0) ir();
    const onHash = () => {
      const h = deHash(window.location.hash);
      if (!h) return;
      setE(sanitizar(h).e);
      ir();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const copiar = async () => {
    const url = window.location.href.split('#')[0] + aHash(e);
    try { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }
    catch { window.prompt('Copiá este enlace:', url); }
  };

  const aria = 'Representación del formato ' + f.nombre + ', ' + medidaTxt
    + (conTapa ? ', con tapa de madera ' + madera(e.m).nombre.toLowerCase() : '')
    + (ilum ? ' e iluminación' : '')
    + (el ? ', elástico ' + el.nombre.toLowerCase() : '')
    + ', sobre pared ' + P.nombre.toLowerCase();

  return (
    <section id="configurador" aria-labelledby="h-config" style={{ background: '#FFFFFF' }}>
      <div className="cf-cab rv">
        <div>
          <p className="cf-etq">04 / Configurar y presupuestar</p>
          <h2 id="h-config">Armá tu iblioteka.</h2>
        </div>
        <p>Seguí los pasos: formato, tapa de madera, iluminación, elástico y pared. La vista y el presupuesto se actualizan al instante.</p>
      </div>

      <div className="cfg">
        {/* ---------- Escena ---------- */}
        <div className="escena" style={{ backgroundColor: P.pared, color: P.texto }}>
          <div className="escena__pildoras" aria-hidden="true">
            <span className="pildora">{f.nombre}</span>
            <span className="pildora">{medidaTxt}</span>
            {conTapa && <span className="pildora"><span className="dot-m" style={{ background: madera(e.m).muestra }} />Tapa {madera(e.m).nombre.toLowerCase()}</span>}
            {ilum && <span className="pildora"><IconoLuz />Iluminación</span>}
            {el && <span className="pildora"><span className="dot-m" style={{ background: el.color }} />Elástico {el.nombre.toLowerCase()}</span>}
          </div>

          <EscenaFoto f={f} conTapa={conTapa} maderaId={e.m} ilum={ilum} el={el} pared={P} aria={aria} />
        </div>

        {/* ---------- Panel ---------- */}
        <div className="cfg__panel">
          <fieldset className="grupo">
            <Paso n={1}>Formato</Paso>
            <div className="opciones tarjetas">
              {FORMATOS.map((x) => (
                <label key={x.id} className="opcion">
                  <input type="radio" name="cf-f" value={x.id} checked={e.f === x.id} onChange={() => cambiar({ f: x.id })} />
                  <span className="cj"><strong>{x.nombre}</strong><span className="comp">{x.comp}</span><span>{moneda(x.precio)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="grupo">
            <Paso n={2}>Tapa de madera{conTapa && <b> · {madera(e.m).nombre}</b>}</Paso>
            {f.tapas.length > 0 ? (
              <>
                <div className="opciones pildoras">
                  <label className="opcion">
                    <input type="radio" name="cf-t" checked={!conTapa} onChange={() => elegirTapa(false)} />
                    <span className="cj"><span className="muestra-color hueca" /><span className="txt">Sin tapa</span></span>
                  </label>
                  <label className="opcion">
                    <input type="radio" name="cf-t" checked={conTapa} onChange={() => elegirTapa(true)} />
                    <span className="cj">
                      <span className="muestra-color" style={{ '--c': madera(e.m || ultimaMadera.current).muestra }} />
                      <span className="txt">{TAPAS.comun.nombre}<small>+{moneda(TAPAS.comun.adicional)} adicional</small></span>
                    </span>
                  </label>
                </div>
                {conTapa && (
                  <>
                    <div className="opciones pildoras opciones--sub" role="radiogroup" aria-label="Madera de la tapa">
                      {MADERAS.map((m) => (
                        <label key={m.id} className="opcion">
                          <input type="radio" name="cf-m" value={m.id} checked={e.m === m.id} onChange={() => cambiar({ m: m.id })} />
                          <span className="cj"><span className="muestra-color" style={{ '--c': m.muestra }} /><span className="txt">{m.nombre}</span></span>
                        </label>
                      ))}
                    </div>
                    <div className="cfg__muestra">
                      <div className="recorte" role="img" aria-label={'Foto de la tapa de madera de ' + madera(e.m).nombre}>
                        <img src={madera(e.m).foto} width="1200" height="896" alt="" />
                      </div>
                      <p>{TEXTOS.terminacionMadera}. {ilum ? TEXTOS.muestraIluminada : TEXTOS.muestraComun}</p>
                    </div>
                  </>
                )}
              </>
            ) : <p className="nota-grupo">{TEXTOS.tapaNoDisponible}</p>}
          </fieldset>

          <fieldset className="grupo">
            <Paso n={3}>Iluminación</Paso>
            {admiteLuz ? (
              <>
                <div className="opciones pildoras">
                  <label className="opcion">
                    <input type="radio" name="cf-l" checked={!ilum} onChange={() => elegirLuz(false)} />
                    <span className="cj"><span className="muestra-color hueca" /><span className="txt">Sin iluminación</span></span>
                  </label>
                  <label className="opcion">
                    <input type="radio" name="cf-l" checked={ilum} onChange={() => elegirLuz(true)} />
                    <span className="cj"><IconoLuz /><span className="txt">{TAPAS.iluminada.nombre}<small>+{moneda(TAPAS.iluminada.adicional)} adicional</small></span></span>
                  </label>
                </div>
                {!conTapa && <p className="nota-grupo">{TEXTOS.iluminacionSinTapa}</p>}
              </>
            ) : <p className="nota-grupo">{TEXTOS.iluminadaNoDisponible}</p>}
          </fieldset>

          <fieldset className="grupo">
            <Paso n={4}>Elástico{el && <b> · {el.nombre}</b>}</Paso>
            <div className="opciones colores">
              <label className="opcion" title="Sin elástico">
                <input type="radio" name="cf-e" checked={!el} onChange={() => cambiar({ el: null })} />
                <span className="cj"><span className="color-muestra color-muestra--sin" /><span className="sr">Sin elástico</span></span>
              </label>
              {ELASTICOS.map((x) => (
                <label key={x.id} className="opcion" title={x.nombre}>
                  <input type="radio" name="cf-e" value={x.id} checked={e.el === x.id} onChange={() => cambiar({ el: x.id })} />
                  <span className="cj"><span className="color-muestra" style={{ background: x.color }} /><span className="sr">{x.nombre}</span></span>
                </label>
              ))}
            </div>
            <p className="nota-grupo">Colores orientativos. {TEXTOS.elasticoAConfirmar}.</p>
          </fieldset>

          <fieldset className="grupo">
            <Paso n={5}>Pared <b>· {P.nombre}</b></Paso>
            <div className="opciones colores">
              {PAREDES.map((p) => (
                <label key={p.id} className="opcion" title={p.nombre}>
                  <input type="radio" name="cf-pared" value={p.id} checked={paredId === p.id} onChange={() => setParedId(p.id)} />
                  <span className="cj"><span className="color-muestra" style={{ background: fondoMuestra(p) }} /><span className="sr">{p.nombre}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grupo grupo--ficha">
            <dl className="ficha">
              <div><dt>Composición</dt><dd>{f.compLarga}</dd></div>
              <div><dt>Medida final</dt><dd>{medidaTxt}</dd></div>
              <div><dt>Terminación</dt><dd>Color ceniza</dd></div>
              <div><dt>Material</dt><dd>Melamina de 12 mm, base MDF</dd></div>
              {conTapa && <div className="ficha__ancha"><dt>Terminación de madera</dt><dd>{TEXTOS.terminacionMadera}</dd></div>}
            </dl>
          </div>

          <div className="presupuesto">
            <h3>Presupuesto</h3>
            <ul className="renglones" aria-live="polite">
              {c.renglones.map((r) => (
                <li key={r.etiqueta}>
                  <span>{r.etiqueta}</span>
                  <span className="monto">{r.incluida ? 'Sin costo adicional' : r.aConfirmar ? 'A confirmar' : moneda(r.monto)}</span>
                </li>
              ))}
            </ul>
            <p className="pie-total">{TEXTOS.pieTotal}</p>
            <button className="enlace-copiar" type="button" onClick={copiar}>{copiado ? 'Enlace copiado ✓' : 'Copiar enlace de esta configuración'}</button>
          </div>

          <div className="cfg__fijo">
            <div className="total"><span className="etq">Total</span><span className="monto">{moneda(c.total)}</span></div>
            {porConfirmar && <span className="cfg__nota">Precios y medidas de referencia, sujetos a confirmación.</span>}
            <p className="cfg__info">{TEXTOS.masInfo}</p>
            <a className="boton" href={wa(mensaje(e))} target="_blank" rel="noopener">Continuar por WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}

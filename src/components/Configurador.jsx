import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cfgLayout, frame, lerpFrame, ease, writeFrame, pathD, moduleTransform } from '../lib/shelf.js';
import { jsAnimOn } from '../hooks/motion.js';
import { wa } from '../config.js';
import {
  FORMATOS, TAPAS, MADERAS, PAREDES, TEXTOS,
  formato, madera, pared as getPared, moneda, num, medidas, sanitizar, calcular, mensaje, aHash, deHash,
} from '../data/catalogo.js';

/* Configurador: nuestro esquema de estantes curvos (con su morph) + lo de la web de diseño:
   tapa común / iluminada con luz, madera, color de pared, ficha, presupuesto, total fijo y estado en la URL. */

const CM = 10 / 3;                 // unidades del lienzo por cm (módulo 90 cm = 300)
const DESK_Y = 900 - 75 * CM;      // tablero de la mesa a 75 cm
const TAB = 12;                    // espesor dibujado de la tapa
const MODULO = { fill: '#E7E0DA', stroke: '#CFC6BC', linea: '#C8BEB3' };
const ORDEN_TAPAS = ['ninguna', 'comun', 'iluminada'];

/* Morph de 750 ms entre layouts. Arranca desde el frame que se ve en pantalla (aunque haya un tween a medias). */
function useShelfTween(target, key, groupsRef) {
  const cur = useRef(target);
  const raf = useRef(0);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; cur.current = target; return; }
    cancelAnimationFrame(raf.current);
    const from = cur.current, to = target;
    if (!jsAnimOn()) { cur.current = to; return; }
    writeFrame(groupsRef.current, from);
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, Math.max(0, now - start) / 750);
      const fr = p >= 1 ? to : lerpFrame(from, to, ease(p));
      writeFrame(groupsRef.current, fr);
      cur.current = fr;
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useLayoutEffect(() => () => cancelAnimationFrame(raf.current), []);
}

/* En pantallas angostas el esquema hace zoom al mueble para que cotas y rótulos se lean. */
function useAngosto(q) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

/* Estado inicial: lo que venga en la URL (#configurador/f=…&t=…&m=…), validado. */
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

export default function Configurador() {
  const [e, setE] = useState(estadoInicial);
  const [sep, setSep] = useState(false);
  const [paredId, setParedId] = useState('blanco');
  const [aviso, setAviso] = useState('');
  const [copiado, setCopiado] = useState(false);
  const tocado = useRef(false);
  const angosto = useAngosto('(max-width: 600px)');

  const f = formato(e.f);
  const P = getPared(paredId);
  const d = medidas(f);
  const c = calcular(e);
  const mk = f.calculada ? '*' : '';
  const medidaTxt = num(d.W) + ' × ' + num(d.H) + ' cm' + (f.calculada ? ' *' : '');

  /* ---- esquema ---- */
  const key = e.f + '|' + sep;
  const L = useMemo(() => cfgLayout(e.f, sep), [e.f, sep]);
  const target = useMemo(() => frame(L, 'lens'), [L]);
  const groupsRef = useRef([0, 1, 2, 3].map(() => ({ g: null, p: [] })));
  useShelfTween(target, key, groupsRef);

  const conTapa = e.t !== 'ninguna';
  const ilum = e.t === 'iluminada';
  const abajo = !!L.tapaAbajo;
  const modH = f.filas === 2 ? 600 + (sep ? 70 : 4) : 300;
  const tapaY = abajo ? L.y0 + 300 : L.y0 - TAB;
  const tapaBase = tapaY + TAB;
  const beamH = L.desk ? DESK_Y - tapaBase : 180;
  const dx0 = L.x0 - 70, dx1 = L.x0 + L.w + 70;
  const mesa = 'M' + dx0 + ' ' + DESK_Y + 'H' + dx1 + 'M' + (dx0 + 30) + ' ' + DESK_Y + 'V892M' + (dx1 - 30) + ' ' + DESK_Y + 'V892';
  const rot1 = conTapa ? TAPAS[e.t].nombre + ' · ' + madera(e.m).nombre : '';
  const rot2 = conTapa ? '(' + 'espesor no representado' + (ilum ? '; iluminación ilustrativa' : '') + ')' : '';
  const rotY = abajo ? tapaBase + 32 : tapaY - 44;
  /* cotas: horizontal arriba en el doble superior (abajo queda la luz y la mesa), abajo en el resto */
  const cotaArriba = e.f === 'doble_superior';
  const yH = cotaArriba ? L.y0 - 34 : L.y0 + modH + 40;
  const xV = L.x0 + L.w + 34;

  /* ---- acciones ---- */
  const ultimaMadera = useRef(e.m || MADERAS[0].id);
  if (e.m) ultimaMadera.current = e.m;
  const cambiar = (parcial) => {
    tocado.current = true;
    const r = sanitizar({ ...e, m: e.m || ultimaMadera.current, ...parcial });
    setAviso(r.descartada ? TEXTOS.descartada : '');
    setE(r.e);
  };
  const elegirFormato = (id) => {
    tocado.current = true;
    const r = sanitizar({ ...e, f: id });
    setAviso(r.descartada ? TEXTOS.descartada : '');
    setE(r.e);
  };

  /* URL: solo se reescribe después de que el usuario toque algo (no ensucia el link de entrada). */
  useEffect(() => {
    if (!tocado.current) return;
    try { window.history.replaceState(null, '', aHash(e)); } catch { /* file:// */ }
  }, [e]);

  /* Si se entra (o se navega) con un link de configuración: aplicar el estado e ir al configurador. */
  useEffect(() => {
    const ir = () => {
      const el = document.getElementById('configurador');
      if (el) requestAnimationFrame(() => el.scrollIntoView());
    };
    if (window.location.hash.indexOf('#configurador/') === 0) ir();
    const onHash = () => {
      const h = deHash(window.location.hash);
      if (!h) return;
      const r = sanitizar(h);
      setAviso(r.descartada ? TEXTOS.descartada : '');
      setE(r.e);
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

  const notaTapa = !f.tapas.length ? TEXTOS.tapaNoDisponible : !f.tapas.includes('iluminada') ? TEXTOS.iluminadaNoDisponible : '';
  const terminacion = 'Ceniza' + (conTapa ? ' + tapa ' + madera(e.m).nombre.toLowerCase() : '');
  const aria = 'Esquema a escala del formato ' + f.nombre + ', ' + medidaTxt + (conTapa ? ', con ' + rot1.toLowerCase() : '') + ', sobre pared ' + P.nombre.toLowerCase();

  return (
    <section id="configurador" aria-labelledby="h-config" style={{ background: '#FFFFFF' }}>
      <div className="cf-cab rv">
        <div>
          <p className="cf-etq lbl" style={{ margin: 0 }}>02 / Configurar y presupuestar</p>
          <h2 id="h-config">Armá tu iblioteka.</h2>
        </div>
        <p>Elegí el formato, la tapa y el color de tu pared. El esquema y el presupuesto se actualizan al instante.</p>
      </div>

      <div className="cfg">
        {/* ---------- Escena ---------- */}
        <div className="escena" style={{ backgroundColor: P.pared, color: P.texto }}>
          <div className="escena__pildoras" aria-hidden="true">
            <span className="pildora">{f.nombre}</span>
            <span className="pildora">{medidaTxt}</span>
            {conTapa && <span className="pildora"><span className="dot-m" style={{ background: madera(e.m).muestra }} />{TAPAS[e.t].nombre}</span>}
          </div>

          <svg className="esc" role="img" aria-label={aria} viewBox={angosto ? '290 -140 960 1140' : '0 -140 1500 1140'} preserveAspectRatio="xMidYMax meet">
            <defs>
              <linearGradient id="luz-v" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgb(255,236,190)" stopOpacity=".9" />
                <stop offset=".25" stopColor="rgb(255,236,190)" stopOpacity=".55" />
                <stop offset=".55" stopColor="rgb(255,236,190)" stopOpacity=".2" />
                <stop offset=".8" stopColor="rgb(255,236,190)" stopOpacity=".06" />
                <stop offset="1" stopColor="rgb(255,236,190)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="luz-h" x1="0" y1="0" x2="1" y2="0">
                {[[0, 0], [.08, .1], [.2, .45], [.32, .85], [.42, 1], [.58, 1], [.68, .85], [.8, .45], [.92, .1], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="#fff" stopOpacity={a} />)}
              </linearGradient>
              <radialGradient id="luz-pool" cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="rgb(255,236,190)" stopOpacity=".55" />
                <stop offset=".5" stopColor="rgb(255,236,190)" stopOpacity=".2" />
                <stop offset="1" stopColor="rgb(255,236,190)" stopOpacity="0" />
              </radialGradient>
              <mask id="luz-mask" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
                <rect x="0" y="0" width="1" height="1" fill="url(#luz-h)" />
              </mask>
            </defs>

            {/* pared y piso: se extienden a los costados para llenar todo el escenario */}
            <rect x="-3000" y="-2000" width="7500" height="2900" fill={P.pared} />
            <rect x="-3000" y="900" width="7500" height="600" fill={P.piso} />
            <rect x="-3000" y="892" width="7500" height="8" fill={P.zocalo} />

            {/* luz de la tapa iluminada (detrás de la mesa y los módulos) */}
            <g className="cf-luz" opacity={ilum ? 1 : 0} aria-hidden="true">
              <rect x={L.x0 - 60} y={tapaBase} width={L.w + 120} height={Math.max(0, beamH)} fill="url(#luz-v)" mask="url(#luz-mask)" />
              {L.desk && <ellipse cx={L.x0 + L.w / 2} cy={DESK_Y} rx={L.w / 2 + 60} ry="22" fill="url(#luz-pool)" />}
            </g>

            {/* mesa ilustrativa (doble superior) */}
            <g className="cf-mesa" opacity={L.desk ? 0.75 : 0} fill="none" stroke={P.linea} strokeWidth="4" strokeLinecap="round">
              <path d={mesa} />
            </g>

            {target.map((m, i) => (
              <g key={i} ref={(el) => { groupsRef.current[i].g = el; }} transform={moduleTransform(m)} opacity={m.o.toFixed(3)}>
                <rect x="8" y="12" width="300" height="300" fill="#000000" opacity="0.06" />
                <rect x="0" y="0" width="300" height="300" fill={MODULO.fill} stroke={MODULO.stroke} strokeWidth="5" />
                {m.lines.map((ln, j) => (
                  <path key={j} ref={(el) => { groupsRef.current[i].p[j] = el; }} d={pathD(ln)} fill="none" stroke={MODULO.linea} strokeWidth="8" strokeLinecap="round" />
                ))}
              </g>
            ))}

            {/* tapa de madera + rótulo */}
            <g className="cf-tapa" opacity={conTapa ? 1 : 0}>
              <rect x={L.x0 - 4} y={tapaY} width={L.w + 8} height={TAB} rx="2" fill={conTapa ? madera(e.m).muestra : MODULO.fill} />
              {ilum && <rect x={L.x0 + 10} y={tapaBase - 3} width={L.w - 20} height="3" fill="rgb(255,236,190)" />}
              {conTapa && (
                <text className="cf-rot" x={L.x0} y={rotY} fill={P.texto}>
                  <tspan x={L.x0}>{rot1}</tspan>
                  <tspan x={L.x0} dy="28" style={{ fontWeight: 400, opacity: 0.8 }}>{rot2}</tspan>
                </text>
              )}
            </g>

            {/* cotas: miden solo los módulos; con los módulos separados no aplican */}
            {!sep && (
              <g className="cf-cotas" key={key + conTapa} stroke={P.linea} fill={P.texto}>
                <line x1={L.x0} y1={yH} x2={L.x0 + L.w} y2={yH} />
                <line x1={L.x0} y1={yH - 9} x2={L.x0} y2={yH + 9} />
                <line x1={L.x0 + L.w} y1={yH - 9} x2={L.x0 + L.w} y2={yH + 9} />
                <text x={L.x0 + L.w / 2} y={cotaArriba ? yH - 14 : yH + 32} textAnchor="middle" stroke={P.pared}>{num(d.W) + ' cm' + mk}</text>
                <line x1={xV} y1={L.y0} x2={xV} y2={L.y0 + modH} />
                <line x1={xV - 9} y1={L.y0} x2={xV + 9} y2={L.y0} />
                <line x1={xV - 9} y1={L.y0 + modH} x2={xV + 9} y2={L.y0 + modH} />
                <text x={xV + 16} y={L.y0 + modH / 2 + 8} stroke={P.pared}>{num(d.H) + ' cm' + mk}</text>
              </g>
            )}
          </svg>

          <div className="escena__pie">
            <p className={'escena__nota' + (aviso ? ' aviso' : '')} aria-live="polite">{aviso || (f.calculada ? TEXTOS.notaCalculada : '')}</p>
            <p className="escena__rotulo">{L.desk ? 'Esquema a escala · mesa ilustrativa, no incluida' : 'Esquema a escala'}</p>
          </div>
        </div>

        {/* ---------- Panel ---------- */}
        <div className="cfg__panel">
          <fieldset className="grupo">
            <legend>Formato</legend>
            <div className="opciones tarjetas">
              {FORMATOS.map((x) => (
                <label key={x.id} className="opcion">
                  <input type="radio" name="cf-f" value={x.id} checked={e.f === x.id} onChange={() => elegirFormato(x.id)} />
                  <span className="cj"><strong>{x.nombre}</strong><span className="comp">{x.comp}</span><span>{moneda(x.precio)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="grupo">
            <legend>Tapa de madera</legend>
            <div className="opciones pildoras">
              {ORDEN_TAPAS.map((t) => {
                const disp = t === 'ninguna' || f.tapas.includes(t);
                return (
                  <label key={t} className="opcion">
                    <input type="radio" name="cf-t" value={t} checked={e.t === t} disabled={!disp} onChange={() => cambiar({ t })} />
                    <span className="cj">
                      {t === 'ninguna' ? <span className="muestra-color hueca" /> : t === 'iluminada' ? <IconoLuz /> : <span className="muestra-color" style={{ '--c': conTapa ? madera(e.m).muestra : MADERAS[0].muestra }} />}
                      <span className="txt">
                        {t === 'ninguna' ? 'Sin tapa' : TAPAS[t].nombre}
                        {t !== 'ninguna' && <small>{disp ? '+' + moneda(TAPAS[t].adicional) + ' adicional' : 'No disponible'}</small>}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            {notaTapa && <p className="nota-grupo">{notaTapa}</p>}
          </fieldset>

          {conTapa && (
            <fieldset className="grupo">
              <legend>Madera <b>· {madera(e.m).nombre}</b></legend>
              <div className="opciones pildoras">
                {MADERAS.map((m) => (
                  <label key={m.id} className="opcion">
                    <input type="radio" name="cf-m" value={m.id} checked={e.m === m.id} onChange={() => cambiar({ m: m.id })} />
                    <span className="cj"><span className="muestra-color" style={{ '--c': m.muestra }} /><span className="txt">{m.nombre}</span></span>
                  </label>
                ))}
              </div>
              <p className="nota-grupo">Colores de muestra provisorios. Madera enchapada y laqueada.</p>
              <div className="cfg__muestra">
                <div className="recorte" role="img" aria-label={'Foto de la tapa de madera de ' + madera(e.m).nombre}>
                  <img src={madera(e.m).foto} width="1200" height="896" alt="" />
                </div>
                <p>{ilum ? TEXTOS.muestraIluminada : TEXTOS.muestraComun}</p>
              </div>
            </fieldset>
          )}

          <fieldset className="grupo">
            <legend>Color de pared <b>· {P.nombre}</b></legend>
            <div className="opciones paredes">
              {PAREDES.map((p) => (
                <label key={p.id} className="opcion" title={p.nombre}>
                  <input type="radio" name="cf-pared" value={p.id} checked={paredId === p.id} onChange={() => setParedId(p.id)} />
                  <span className="cj"><span className="pared-muestra" style={{ background: p.pared }} /><span className="sr">{p.nombre}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grupo">
            <label className="interruptor">
              <span><b>Separar módulos</b><small>Cada módulo puede ubicarse por separado</small></span>
              <input type="checkbox" checked={sep} onChange={() => setSep((s) => !s)} />
              <i aria-hidden="true" />
            </label>
          </div>

          <div className="grupo grupo--ficha">
            <dl className="ficha">
              <div><dt>Composición</dt><dd>{f.comp}</dd></div>
              <div><dt>Medida final</dt><dd>{medidaTxt}</dd></div>
              <div><dt>Terminación</dt><dd>{terminacion}</dd></div>
              <div><dt>Material</dt><dd>Melamina sobre MDF de 12 mm</dd></div>
            </dl>
          </div>

          <div className="presupuesto">
            <h3>Presupuesto</h3>
            <ul className="renglones" aria-live="polite">
              {c.renglones.map((r) => (
                <li key={r.etiqueta}>
                  <span>{r.etiqueta}{r.estado !== 'confirmado' && <span className="prov">{TEXTOS.provisorio}</span>}</span>
                  <span className="monto">{r.incluida ? 'Sin costo adicional' : moneda(r.monto)}</span>
                </li>
              ))}
            </ul>
            <p className="pie-total">{TEXTOS.pieTotal}</p>
            <button className="enlace-copiar" type="button" onClick={copiar}>{copiado ? 'Enlace copiado ✓' : 'Copiar enlace de esta configuración'}</button>
            <p className="condiciones">{TEXTOS.condiciones}</p>
          </div>

          <div className="cfg__fijo">
            <div className="total"><span className="etq">Total</span><span className="monto">{moneda(c.total)}</span></div>
            {c.provisorio && <span className="sello-prov">{TEXTOS.provisorio}</span>}
            <a className="boton" href={wa(mensaje(e, sep))} target="_blank" rel="noopener">Continuar por WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}

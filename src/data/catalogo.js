/* Datos comerciales del configurador (precios y reglas del cliente, tomados de la web de diseño).
   Para cambiar un precio o una regla se edita SOLO este archivo.
   estado: confirmado | provisorio → si algo es provisorio se muestra la nota "sujetos a confirmación". */

export const MONEDA = '$';

/* cols × filas de módulos. calculada: la medida total no figura en la ficha (2 × 90 + 1,2 de luz), a confirmar. */
/* compLarga: la composición escrita completa (Correcciones 1.2: "2 Módulos A + 2 Módulos B"). */
export const FORMATOS = [
  { id: 'doble_superior', nombre: 'Doble superior', comp: '1A + 1B', compLarga: '1 Módulo A + 1 Módulo B', cols: 2, filas: 1, calculada: true, uso: 'Sobre escritorio o mesa', precio: 1400000, estado: 'confirmado', tapas: ['comun', 'iluminada'] },
  { id: 'cuadruple', nombre: 'Cuádruple', comp: '2A + 2B', compLarga: '2 Módulos A + 2 Módulos B', cols: 2, filas: 2, calculada: false, uso: 'Pared principal, living o estudio', precio: 2500000, estado: 'confirmado', tapas: [] },
  { id: 'doble_vertical', nombre: 'Doble vertical', comp: '1A + 1B', compLarga: '1 Módulo A + 1 Módulo B', cols: 1, filas: 2, calculada: true, uso: 'Rincones y paredes angostas', precio: 1400000, estado: 'confirmado', tapas: [] },
  { id: 'doble_inferior', nombre: 'Doble inferior', comp: '1A + 1B', compLarga: '1 Módulo A + 1 Módulo B', cols: 2, filas: 1, calculada: true, uso: 'Aparador o mueble bajo', precio: 1400000, estado: 'confirmado', tapas: ['comun'] },
];

/* Tapa de madera e Iluminación son opciones separadas (Correcciones 1.2). En el estado se guardan como
   t = 'ninguna' | 'comun' (tapa) | 'iluminada' (tapa + iluminación): la iluminación va integrada en la tapa.
   Iluminación = +$100.000 sobre la tapa (antes: tapa iluminada $400.000 − tapa común $300.000). Precios a confirmar por IK. */
export const TAPAS = {
  comun: { nombre: 'Tapa de madera', adicional: 300000, estado: 'provisorio' },
  iluminada: { nombre: 'Iluminación', adicional: 100000, estado: 'provisorio' },
};

/* Elástico: 5 colores (nombres y tonos orientativos según la foto de IK). precio null = a confirmar: no suma al total. */
export const ELASTICOS = [
  { id: 'beige', nombre: 'Beige', color: '#BFA084' },
  { id: 'bordo', nombre: 'Bordó', color: '#8B1A2B' },
  { id: 'azul', nombre: 'Azul marino', color: '#1C2638' },
  { id: 'negro', nombre: 'Negro', color: '#1E1E1E' },
  { id: 'verde', nombre: 'Verde inglés', color: '#3D4F44' },
];
export const ELASTICO = { nombre: 'Elástico', precio: null, estado: 'provisorio' };

/* muestra = color de la madera en las muestras circulares (provisorios). La vista usa assets/cfg/tapa-<id>.webp. */
export const MADERAS = [
  { id: 'kiri', nombre: 'Kiri', muestra: '#D8BC92', foto: 'assets/C3-kiri.jpg' },
  { id: 'paraiso', nombre: 'Paraíso', muestra: '#8A5A35', foto: 'assets/C4-paraiso.jpg' },
  { id: 'guatambu', nombre: 'Guatambú', muestra: '#C29A62', foto: 'assets/C5-guatambu.jpg' },
];

/* Paredes del escenario (Correcciones 1.2): solo ambientación, no entran al presupuesto.
   La vista usa fotos reales (assets/cfg/pared-<id>-*.webp); los colores quedan de respaldo mientras carga. */
export const PAREDES = [
  { id: 'blanco', nombre: 'Blanco', pared: '#F5F5F5', piso: '#E2E2E2', zocalo: '#EBEBEB', linea: '#8C8C8C', texto: '#4D4D4D' },
  { id: 'ceniza', nombre: 'Ceniza', pared: '#B9B4AD', piso: '#A39E97', zocalo: '#ADA8A1', linea: '#57534E', texto: '#2C2A27' },
  { id: 'kiri', nombre: 'Madera kiri', pared: '#E3C9A0', piso: '#CDB08A', zocalo: '#D8BD95', linea: '#7A6145', texto: '#3D2F20', textura: 'kiri' },
  { id: 'ladrillo', nombre: 'Ladrillo loft', pared: '#9E5238', piso: '#4A4643', zocalo: '#3F3B38', linea: '#F0DDD3', texto: '#FFF5EF', textura: 'ladrillo' },
];

export const TEXTOS = {
  pieTotal: 'IVA incluido.',
  masInfo: 'Para más información, oprimir estos botones.',
  provisorio: 'Precio provisorio',
  mensajeProvisorio: 'Aviso: hay precios provisorios, sujetos a confirmación.',
  tapaNoDisponible: 'Este formato no lleva tapa: la tapa de madera es opcional en el doble superior y el doble inferior.',
  iluminadaNoDisponible: 'La iluminación solo está disponible en el doble superior.',
  iluminacionSinTapa: 'La iluminación va integrada en la tapa de madera: si la sumás, se agrega la tapa.',
  muestraComun: 'Foto de referencia de la tapa; la madera elegida puede variar.',
  muestraIluminada: 'Foto de referencia de la tapa; la madera puede variar. La luz de la vista es ilustrativa.',
  elasticoAConfirmar: 'Precio a confirmar',
  terminacionMadera: 'MDF enchapado + laca satinada',
};

export const formato = (id) => FORMATOS.find((f) => f.id === id) || FORMATOS[1];
export const madera = (id) => MADERAS.find((m) => m.id === id);
export const pared = (id) => PAREDES.find((p) => p.id === id) || PAREDES[0];
export const elastico = (id) => ELASTICOS.find((x) => x.id === id) || null;

/* $1.400.000 */
export const moneda = (n) => MONEDA + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const num = (n) => String(+n.toFixed(1)).replace('.', ',');

/* Medidas en cm de un formato (módulo 90, luz 1,2). */
export const medidas = (f) => ({ W: f.cols * 90 + (f.cols - 1) * 1.2, H: f.filas * 90 + (f.filas - 1) * 1.2 });

/* Deja la configuración siempre válida: { f, t, m, el }. Si el formato no admite la tapa (o la iluminación),
   se quita sin aviso (Correcciones 1.2); la iluminación sola baja a tapa común. */
export function sanitizar(e) {
  const f = formato(e && e.f);
  const out = { f: f.id, t: 'ninguna', m: null, el: elastico(e && e.el) ? e.el : null };
  let t = e && e.t;
  if (t === 'iluminada' && !f.tapas.includes('iluminada')) t = 'comun';
  if (t && t !== 'ninguna' && TAPAS[t] && f.tapas.includes(t)) { out.t = t; out.m = madera(e.m) ? e.m : MADERAS[0].id; }
  return { e: out };
}

/* Total = formato + tapa de madera + iluminación. El elástico figura pero no suma mientras su precio sea null. */
export function calcular(e) {
  const f = formato(e.f);
  const renglones = [{ etiqueta: f.nombre, monto: f.precio, estado: f.estado }];
  let total = f.precio, provisorio = f.estado !== 'confirmado';
  const sumar = (etiqueta, x) => { renglones.push({ etiqueta, monto: x.adicional, estado: x.estado }); total += x.adicional; if (x.estado !== 'confirmado') provisorio = true; };
  if (e.t !== 'ninguna') {
    sumar(TAPAS.comun.nombre, TAPAS.comun);
    renglones.push({ etiqueta: 'Madera: ' + madera(e.m).nombre, incluida: true, estado: 'confirmado' });
    if (e.t === 'iluminada') sumar(TAPAS.iluminada.nombre, TAPAS.iluminada);
  }
  if (e.el) {
    const el = elastico(e.el);
    if (ELASTICO.precio == null) { renglones.push({ etiqueta: 'Elástico ' + el.nombre.toLowerCase(), aConfirmar: true }); provisorio = true; }
    else { renglones.push({ etiqueta: 'Elástico ' + el.nombre.toLowerCase(), monto: ELASTICO.precio, estado: ELASTICO.estado }); total += ELASTICO.precio; }
  }
  return { renglones, total, provisorio };
}

export function mensaje(e) {
  const f = formato(e.f), c = calcular(e);
  const l = ['¡Hola! Quiero consultar por esta iblioteka:', 'Formato: ' + f.nombre + ' (' + f.compLarga + ')'];
  if (e.t !== 'ninguna') l.push('Tapa de madera: ' + madera(e.m).nombre); else l.push('Tapa de madera: sin tapa');
  if (f.tapas.includes('iluminada')) l.push('Iluminación: ' + (e.t === 'iluminada' ? 'sí' : 'no'));
  l.push('Elástico: ' + (e.el ? elastico(e.el).nombre : 'sin elástico'));
  l.push('', 'Presupuesto:');
  c.renglones.forEach((r) => { if (!r.incluida) l.push('- ' + r.etiqueta + ': ' + (r.aConfirmar ? 'a confirmar' : moneda(r.monto))); });
  l.push('Total: ' + moneda(c.total), TEXTOS.pieTotal);
  if (c.provisorio) l.push('', TEXTOS.mensajeProvisorio);
  return l.join('\n');
}

/* Estado ↔ URL (#configurador/f=…&t=…&m=…&e=…), compatible con los enlaces anteriores. */
export function aHash(e) {
  const p = ['f=' + e.f];
  if (e.t !== 'ninguna') { p.push('t=' + e.t); p.push('m=' + e.m); }
  if (e.el) p.push('e=' + e.el);
  return '#configurador/' + p.join('&');
}
export function deHash(h) {
  if (!h || h.indexOf('#configurador/') !== 0) return null;
  const o = {};
  h.slice('#configurador/'.length).split('&').forEach((kv) => { const a = kv.split('='); o[a[0]] = decodeURIComponent(a[1] || ''); });
  return { f: o.f, t: o.t || 'ninguna', m: o.m || null, el: o.e || null };
}

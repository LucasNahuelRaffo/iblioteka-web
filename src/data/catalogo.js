/* Datos comerciales del configurador (precios y reglas del cliente, tomados de la web de diseño).
   Para cambiar un precio o una regla se edita SOLO este archivo.
   estado: confirmado | provisorio → si algo es provisorio se muestra el sello "Precio provisorio". */

export const MONEDA = '$';

/* cols × filas de módulos. calculada: la medida total no figura en la ficha (2 × 90 + 1,2 de luz), a confirmar. */
export const FORMATOS = [
  { id: 'doble_superior', nombre: 'Doble superior', comp: '1A + 1B', cols: 2, filas: 1, calculada: true, uso: 'Sobre escritorio o mesa', precio: 1400000, estado: 'confirmado', tapas: ['comun', 'iluminada'] },
  { id: 'cuadruple', nombre: 'Cuádruple', comp: '2A + 2B', cols: 2, filas: 2, calculada: false, uso: 'Pared principal, living o estudio', precio: 2500000, estado: 'confirmado', tapas: [] },
  { id: 'doble_vertical', nombre: 'Doble vertical', comp: '1A + 1B', cols: 1, filas: 2, calculada: true, uso: 'Rincones y paredes angostas', precio: 1400000, estado: 'confirmado', tapas: [] },
  { id: 'doble_inferior', nombre: 'Doble inferior', comp: '1A + 1B', cols: 2, filas: 1, calculada: true, uso: 'Aparador o mueble bajo', precio: 1400000, estado: 'confirmado', tapas: ['comun'] },
];

/* La tapa iluminada REEMPLAZA a la común (no se suman). No existe iluminación sin tapa. */
export const TAPAS = {
  comun: { nombre: 'Tapa común', adicional: 300000, estado: 'provisorio' },
  iluminada: { nombre: 'Tapa iluminada', adicional: 400000, estado: 'provisorio' },
};

/* muestra = color de la madera en el esquema y en la muestra circular (provisorios). */
export const MADERAS = [
  { id: 'kiri', nombre: 'Kiri', muestra: '#D8BC92', foto: 'assets/C3-kiri.jpg' },
  { id: 'paraiso', nombre: 'Paraíso', muestra: '#8A5A35', foto: 'assets/C4-paraiso.jpg' },
  { id: 'guatambu', nombre: 'Guatambú', muestra: '#C29A62', foto: 'assets/C5-guatambu.jpg' },
];

/* Colores de pared del escenario: solo neutros. No entran al presupuesto. */
export const PAREDES = [
  { id: 'blanco', nombre: 'Blanco', pared: '#F5F5F5', piso: '#E2E2E2', zocalo: '#EBEBEB', linea: '#8C8C8C', texto: '#4D4D4D' },
  { id: 'gris-claro', nombre: 'Gris claro', pared: '#C4C4C4', piso: '#ADADAD', zocalo: '#B8B8B8', linea: '#5E5E5E', texto: '#2C2C2C' },
  { id: 'gris-oscuro', nombre: 'Gris oscuro', pared: '#4A4A4A', piso: '#3A3A3A', zocalo: '#424242', linea: '#B5B5B5', texto: '#EDEDED' },
  { id: 'negro', nombre: 'Negro', pared: '#111111', piso: '#1C1C1C', zocalo: '#181818', linea: '#8C8C8C', texto: '#E4E4E4' },
];

export const TEXTOS = {
  pieTotal: 'IVA incluido. No incluye envío, se coordina por WhatsApp.',
  condiciones: 'Instalación, seña, medios de pago, plazos y validez del presupuesto: a confirmar por WhatsApp.',
  provisorio: 'Precio provisorio',
  mensajeProvisorio: 'Aviso: es un precio provisorio, sujeto a confirmación.',
  tapaNoDisponible: 'Este formato no lleva tapa: la tapa de madera es opcional en el doble superior y el doble inferior.',
  iluminadaNoDisponible: 'La tapa iluminada solo está disponible en el doble superior.',
  descartada: 'Se quitó la tapa elegida porque este formato no la admite.',
  muestraComun: 'Foto de referencia de la tapa; la madera elegida puede variar.',
  muestraIluminada: 'Foto de referencia de la tapa; la madera puede variar. La luz del esquema es ilustrativa.',
  notaCalculada: '* Medida calculada, a confirmar.',
};

export const formato = (id) => FORMATOS.find((f) => f.id === id) || FORMATOS[1];
export const madera = (id) => MADERAS.find((m) => m.id === id);
export const pared = (id) => PAREDES.find((p) => p.id === id) || PAREDES[0];

/* $1.400.000 */
export const moneda = (n) => MONEDA + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const num = (n) => String(+n.toFixed(1)).replace('.', ',');

/* Medidas en cm de un formato (módulo 90, luz 1,2). */
export const medidas = (f) => ({ W: f.cols * 90 + (f.cols - 1) * 1.2, H: f.filas * 90 + (f.filas - 1) * 1.2 });

/* Deja la configuración siempre válida. Devuelve { e, descartada }. */
export function sanitizar(e) {
  const f = formato(e && e.f);
  const out = { f: f.id, t: 'ninguna', m: null };
  let descartada = false;
  const t = e && e.t;
  if (t && t !== 'ninguna') {
    if (TAPAS[t] && f.tapas.includes(t)) { out.t = t; out.m = madera(e.m) ? e.m : MADERAS[0].id; }
    else descartada = true;
  }
  return { e: out, descartada };
}

/* Total = precio del formato + adicional de UNA tapa. */
export function calcular(e) {
  const f = formato(e.f);
  const renglones = [{ etiqueta: f.nombre, monto: f.precio, estado: f.estado }];
  let total = f.precio, provisorio = f.estado !== 'confirmado';
  if (e.t !== 'ninguna') {
    const tp = TAPAS[e.t];
    renglones.push({ etiqueta: tp.nombre, monto: tp.adicional, estado: tp.estado });
    renglones.push({ etiqueta: 'Madera: ' + madera(e.m).nombre, incluida: true, estado: 'confirmado' });
    total += tp.adicional;
    if (tp.estado !== 'confirmado') provisorio = true;
  }
  return { renglones, total, provisorio };
}

export function mensaje(e, sep) {
  const f = formato(e.f), c = calcular(e);
  const l = ['¡Hola! Quiero consultar por esta iblioteka:', 'Formato: ' + f.nombre + ' (' + f.comp + ')'];
  if (e.t !== 'ninguna') { l.push('Tapa: ' + TAPAS[e.t].nombre); l.push('Madera: ' + madera(e.m).nombre); } else l.push('Tapa: sin tapa');
  if (sep) l.push('Módulos separados');
  l.push('', 'Presupuesto:');
  c.renglones.forEach((r) => { if (!r.incluida) l.push('- ' + r.etiqueta + ': ' + moneda(r.monto)); });
  l.push('Total: ' + moneda(c.total), TEXTOS.pieTotal);
  if (c.provisorio) l.push('', TEXTOS.mensajeProvisorio);
  return l.join('\n');
}

/* Estado ↔ URL (#configurador/f=…&t=…&m=…), compatible con los enlaces de la web de diseño. */
export function aHash(e) {
  const p = ['f=' + e.f];
  if (e.t !== 'ninguna') { p.push('t=' + e.t); p.push('m=' + e.m); }
  return '#configurador/' + p.join('&');
}
export function deHash(h) {
  if (!h || h.indexOf('#configurador/') !== 0) return null;
  const o = {};
  h.slice('#configurador/'.length).split('&').forEach((kv) => { const a = kv.split('='); o[a[0]] = decodeURIComponent(a[1] || ''); });
  return { f: o.f, t: o.t || 'ninguna', m: o.m || null };
}

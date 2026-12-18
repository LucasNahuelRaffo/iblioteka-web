const FAQ = [
  ['¿Qué formatos puedo armar?', 'Combinando los módulos A y B: doble superior, doble inferior y doble vertical (1A + 1B), o cuádruple (2A + 2B).'],
  ['¿Cuánto mide?', 'Cada módulo mide 90 × 90 cm. El cuádruple llega a 181,2 × 181,2 cm, con 1,2 cm de luz entre módulos. Sugerimos colgarlo a 32 cm del piso.'],
  ['¿De qué material es?', 'Melamina de 12 mm, base MDF, color ceniza: alta resistencia y fácil mantenimiento. Para los formatos doble superior e inferior hay una tapa de madera opcional (MDF enchapado + laca satinada) en kiri, paraíso o guatambú.'],
  ['¿Viene armada?', 'Cada módulo llega en su caja de madera con todas las piezas, perchas y elementos para armarlo: regla, bulones, tornillos, tarugos, tapitas y elástico. [Agregar si ofrecen armado o instalación.]'],
  ['¿Puedo separar los módulos?', 'Sí. Cada módulo se puede ubicar por separado y combinar para armar la estructura que quieras.'],
  ['¿Precio, envíos y plazos?', '[Precio por formato, zonas de envío y tiempos de entrega.] Escribinos por WhatsApp y te respondemos con todo el detalle.'],
];

const flat = { filter: 'none', backdropFilter: 'none', textShadow: 'none' };
const line = '1px solid #CDCDCD';

export default function Preguntas() {
  return (
    <section id="preguntas" style={{ padding: 'var(--sec-pad) 0', background: '#F5F5F5', opacity: 1, filter: 'none' }}>
      <div className="sec-in" style={{ display: 'flex', flexWrap: 'wrap', gap: 48, ...flat, opacity: 1 }}>
        <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 18, ...flat, opacity: 1, transform: 'none', mixBlendMode: 'normal' }}>
          <div>
            <p className="sec-id">08 / Preguntas</p>
            <h2 className="t-titulo">Lo que siempre{' '}<br />nos preguntan.</h2>
          </div>
        </div>
        <div style={{ flex: '1.6 1 520px', display: 'flex', flexDirection: 'column', ...flat, opacity: 1, transform: 'none' }}>
          {FAQ.map(([q, a], i) => (
            <details key={q} style={{ borderTop: line, ...(i === FAQ.length - 1 ? { borderBottom: line } : null), padding: '24px 0', ...flat, opacity: 1, transform: 'none', mixBlendMode: 'normal' }}>
              <summary style={{ display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 'var(--t-sub)', fontWeight: 700, letterSpacing: '-0.01em', ...flat, color: '#111111' }}>{q}<span className="faq__mas" aria-hidden="true" style={{ fontSize: 26, fontWeight: 400, lineHeight: 1, ...flat }}>+</span></summary>
              <p style={{ margin: '14px 0 0', fontSize: 'var(--t-desc)', lineHeight: 1.6, color: '#4D4D4D', maxWidth: 640, ...flat }}>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

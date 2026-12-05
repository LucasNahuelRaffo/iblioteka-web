const MATERIALES = ['Piezas', 'Perchas', 'Regla', 'Bulones', 'Tornillos', 'Tarugos', 'Tapitas', 'Elástico'];

const pill = (i) => ({ background: '#0E0E0E', color: '#F5F5F5', borderRadius: 999, padding: '8px 16px', fontSize: 14, fontWeight: 600, fontFamily: "var(--fuente)", letterSpacing: '0.02em', transition: 'transform 0.25s ease, background 0.25s ease, color 0.25s ease', cursor: 'default', animation: `pillIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) ${i * 0.07}s both` });

export default function Caja() {
  return (
    <section id="caja" style={{ padding: '120px 0', background: '#F5F5F5', height: 1075 }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 32px', display: 'flex', flexWrap: 'wrap', gap: 56, alignItems: 'center' }}>
        <div className="rv" style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: 24 }}>
          <p className="lbl" style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#6A6A6A' }}>07 / La caja</p>
          <h2 style={{ margin: 0, fontSize: 'clamp(36px, 4.6vw, 68px)', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, color: '#0E0E0E' }}>Llega en su propia caja de madera.</h2>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: '#333333', maxWidth: 520 }}>Cada módulo viene prolijamente acomodado y protegido en una caja de madera de 93,5 × 65 cm, diseñada para el traslado y pensada para reutilizarse después.</p>
          <p style={{ margin: '0 0 -12px 0', alignSelf: 'flex-start', fontSize: 14, fontWeight: 700, letterSpacing: '0.02em', color: '#0E0E0E' }}>Materiales incluidos en la caja</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: 540 }}>
            {MATERIALES.map((m, i) => <span key={m} style={pill(i)}>{m}</span>)}
          </div>
        </div>
        <div style={{ flex: '1.2 1 480px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
          <div className="rv" style={{ gridColumn: 'span 2', borderRadius: 26, overflow: 'hidden', background: '#FFFFFF' }}><img loading="lazy" decoding="async" src="assets/caja.jpg" alt="Caja de madera de la iblioteka con su gráfica de círculos negros" style={{ width: '100%', height: 360, objectFit: 'contain', display: 'block' }} /></div>
          <div className="rv" style={{ borderRadius: 22, overflow: 'hidden', height: 240 }}><img loading="lazy" decoding="async" src="assets/cajas-accesorios.jpg" alt="Cajas de accesorios con tapitas, elástico y herrajes" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></div>
          <div className="rv" style={{ borderRadius: 22, overflow: 'hidden', height: 240 }}><img loading="lazy" decoding="async" src="assets/ambiente-pasillo.jpg" alt="La caja colgada en la pared como un cuadro, junto a la iblioteka" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', display: 'block' }} /></div>
        </div>
      </div>
    </section>
  );
}

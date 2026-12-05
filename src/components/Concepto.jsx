/* 03 / Concepto: texto + principios a la izquierda y foto de detalle a la derecha. Estilos en styles/diseno.css (.cpt). */
const PRINCIPIOS = [
  ['Retícula modular', 'Dos módulos de 90 × 90 cm, A y B, que se combinan en cuatro formatos.'],
  ['Curvas que respiran', 'Los estantes y las divisiones se curvan y cambian el ritmo de cada hueco.'],
  ['Entre función y escultura', 'Ordena libros y objetos; vacía, se sostiene sola como pieza.'],
];

export default function Concepto() {
  return (
    <section id="concepto" className="cpt" aria-labelledby="h-concepto">
      <div className="cpt__grid">
        <div className="cpt__texto rv">
          <p className="cpt__etq lbl">03 / Concepto</p>
          <h2 id="h-concepto"><span>Hay objetos que almacenan y ordenan.</span> Y hay objetos que cambian la manera en que uno percibe el espacio.</h2>
          <p className="cpt__desc">La <strong>iblioteka</strong> combina una retícula modular con líneas curvas que modifican el ritmo de sus divisiones. Organiza libros y objetos mientras redefine la pared que habita.</p>
          <ol className="cpt__lista">
            {PRINCIPIOS.map(([t, d], n) => (
              <li key={t}><span className="n">{String(n + 1).padStart(2, '0')}</span><div><b>{t}</b><p>{d}</p></div></li>
            ))}
          </ol>
          <a className="cpt__link" href="#formatos">Conocé los formatos <span aria-hidden="true">→</span></a>
        </div>
        <figure className="cpt__foto rv">
          <span className="cpt__marco"><img src="assets/quad-angulo.jpg" width="1200" height="1600" loading="lazy" alt="Detalle de la iblioteka vista en ángulo: placas curvas que dividen los estantes en el encuentro entre dos módulos." decoding="async" /></span>
          <figcaption>Encuentro entre los módulos A y B</figcaption>
        </figure>
      </div>
    </section>
  );
}

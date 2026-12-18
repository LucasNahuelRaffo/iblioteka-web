import Marca from './Marca.jsx';

/* Portada: una sola foto en ambiente de fondo, de borde a borde (pedido de IK: la del doble vertical con el sillón
   de cuero), con el título y los botones por encima. Estilos en styles/diseno.css (.portada).
   pos = object-position, para que el mueble quede a la derecha del texto. */
const FOTO = { src: 'assets/G4-lectura.jpg', pos: '60% 45%', alt: 'iblioteka doble vertical junto a un sillón de cuero y una lámpara de pie' };

export default function Hero() {
  return (
    <section id="inicio" className="portada" aria-labelledby="h-nombre">
      <div className="portada__fondo">
        <figure className="portada__foto activa">
          <img className="difuso" src={FOTO.src} alt="" aria-hidden="true" decoding="async" />
          <img className="nitida" src={FOTO.src} width="896" height="1200" alt={FOTO.alt} style={{ objectPosition: FOTO.pos }} fetchPriority="high" decoding="async" />
        </figure>
      </div>
      <div className="portada__texto">
        {/* PROVISORIO: texto hasta recibir el logotipo original de IRIZAR KON en SVG. */}
        <span className="firma-hero">IRIZAR KON</span>
        <div className="nombre-caja"><Marca as="h1" className="nombre" id="h-nombre" /></div>
        <p className="lead">Una biblioteca modular</p>
        <div className="portada__acciones">
          <a className="boton" href="#configurador"><span>Configurar y presupuestar</span><span aria-hidden="true">→</span></a>
          <a className="boton boton--contorno" href="#formatos">Ver los formatos</a>
        </div>
      </div>
    </section>
  );
}

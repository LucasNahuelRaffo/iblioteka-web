/* Logotipo iblioteka: un solo lugar para todos sus usos (menú, carátula y banner final).
   PROVISORIO: se muestra como texto hasta recibir el archivo original de IRIZAR KON (las «i» llevan el punto
   cuadrado y no se debe recomponer con otra tipografía). Cuando llegue el SVG: guardarlo en
   public/assets/iblioteka.svg (y iblioteka-blanco.svg si hay versión clara) y poner SVG_LISTO en true. */
const SVG_LISTO = false;

export default function Marca({ className, claro = false, as: Tag = 'span', ...rest }) {
  if (SVG_LISTO) {
    return (
      <Tag className={className} {...rest}>
        <img className="marca__img" src={claro ? 'assets/iblioteka-blanco.svg' : 'assets/iblioteka.svg'} alt="iblioteka" />
      </Tag>
    );
  }
  return <Tag className={className} {...rest}>iblioteka</Tag>;
}

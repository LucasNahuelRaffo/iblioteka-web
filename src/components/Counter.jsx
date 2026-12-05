import { useCountUp } from '../hooks/motion.js';

/* Número que cuenta de 0 al valor al entrar en pantalla. Muestra el valor final sin JS / con reduced-motion. */
export default function Counter({ to, dec = 0 }) {
  const ref = useCountUp();
  return (
    <span ref={ref} className="cnt" data-to={to} data-dec={dec || undefined}>
      {Number(to).toFixed(dec).replace('.', ',')}
    </span>
  );
}

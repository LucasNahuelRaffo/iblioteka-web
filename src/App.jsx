import { useScrollReveal } from './hooks/motion.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Formatos from './components/Formatos.jsx';
import Concepto from './components/Concepto.jsx';
import Ambientes from './components/Ambientes.jsx';
import Configurador from './components/Configurador.jsx';
import Detalles from './components/Detalles.jsx';
import Showroom from './components/Showroom.jsx';
import Preguntas from './components/Preguntas.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';

export default function App() {
  useScrollReveal();
  return (
    <div style={{ fontFamily: "var(--fuente)", color: '#111111', background: '#FFFFFF', width: '100%', overflowX: 'clip' }}>
      <Header />
      {/* Orden de las Correcciones 1.2: 01 Carátula, 02 Concepto, 03 Formatos, 04 Configurador, 05 Espacio,
          06 Detalles, 07 Estudio y Showroom, 08 Cierre. (La Banda pasa a ser el banner final.) */}
      <Hero />
      <Concepto />
      <Formatos />
      <Configurador />
      <Ambientes />
      <Detalles />
      <Showroom />
      <Preguntas />
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

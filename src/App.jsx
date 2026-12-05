import { useScrollReveal } from './hooks/motion.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Formatos from './components/Formatos.jsx';
import Concepto from './components/Concepto.jsx';
import Banda from './components/Banda.jsx';
import Ambientes from './components/Ambientes.jsx';
import Configurador from './components/Configurador.jsx';
import Detalles from './components/Detalles.jsx';
import Maderas from './components/Maderas.jsx';
import Caja from './components/Caja.jsx';
import Showroom from './components/Showroom.jsx';
import Preguntas from './components/Preguntas.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';

export default function App() {
  useScrollReveal();
  return (
    <div style={{ fontFamily: "var(--fuente)", color: '#111111', background: '#FFFFFF', width: '100%', overflowX: 'clip' }}>
      <Header />
      <Hero />
      <Formatos />
      <Configurador />
      <Concepto />
      <Banda />
      <Ambientes />
      <Detalles />
      <Maderas />
      <Caja />
      <Showroom />
      <Preguntas />
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

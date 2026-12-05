import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import './styles/diseno.css';
import App from './App.jsx';

/* Marca cada imagen cuando termina de cargar (o falla) para que aparezca con fundido (ver global.css).
   Es un atributo y no una clase: React reescribe className en algunos componentes y la borraría.
   Se registra antes del render, así no se pierde ningún "load". */
const marcar = (e) => { if (e.target instanceof HTMLImageElement) e.target.setAttribute('data-ok', ''); };
document.addEventListener('load', marcar, true);
document.addEventListener('error', marcar, true);

createRoot(document.getElementById('app')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

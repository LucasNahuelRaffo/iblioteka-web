# iblioteka — web

Landing de la **iblioteka**, estantería modular de diseño por **IRIZAR KON**.

Hecha en **React + Vite**, dividida por secciones. El HTML original (pre-React) quedó de referencia en `legacy/index.html`.

## Estructura

```
index.html              entry de Vite (meta, fuentes)
public/assets/          imágenes (se sirven tal cual en /assets/)
src/
  config.js             ← número de WhatsApp y switch de animaciones
  data/catalogo.js      ← precios, tapas, maderas, colores de pared y textos del configurador
  App.jsx               arma la página con las secciones
  components/           una sección por archivo:
    Header, Hero, Concepto, Banda, Ambientes, Configurador,
    Detalles (+ Counter), Caja, Showroom, Preguntas, Footer, WhatsAppFloat
  lib/shelf.js          geometría de los módulos curvos del configurador
  hooks/motion.js       reveal on scroll, contadores, prefers-reduced-motion
  data/bandTiles.js     patrón SVG de la banda
  styles/global.css     paleta (blancos/grises + rojo), keyframes y secciones
  styles/diseno.css     diseño nuevo del cliente: Header, Hero (portada) y Configurador
```

## Diseño

Hero, header, paleta (blanco/grises, rojo `#c8281e` solo en acciones y detalles) y tipografía (Inter) siguen la web de diseño del cliente. El configurador mantiene el esquema de estantes curvos y suma tapa común / iluminada (con luz), madera, color de pared, ficha, presupuesto con total fijo, "Copiar enlace" y estado en la URL (`#configurador/f=…&t=…&m=…`).

## Antes de publicar

- **Precios**: en `src/data/catalogo.js`. Las tapas están marcadas `provisorio` (muestra el sello "Precio provisorio"); al confirmarlas, cambiar `estado` a `confirmado`.
- **WhatsApp**: `src/config.js` (ya tiene el número del cliente).
- Quedan entre corchetes para completar: `[DIRECCIÓN DEL SHOWROOM]`, `[DÍAS Y HORARIOS]`, `[LINK GOOGLE MAPS]` (Showroom y Footer), el texto del estudio (Showroom) y la respuesta de precios y envíos (Preguntas).

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build y publicación

```bash
npm run build      # genera dist/
npm run preview    # prueba el build en local
```

Se publica el contenido de **`dist/`** (rutas relativas, funciona en cualquier subcarpeta).

- **Netlify / Vercel**: build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: subí el contenido de `dist/` a la rama/carpeta que sirva Pages (o usá una GitHub Action con `npm run build`). `dist/` ya incluye `.nojekyll`.

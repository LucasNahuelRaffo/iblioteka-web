/* 06 / Detalles e instructivos (Correcciones 1.2): videos de unboxing, ensamble e instalación.
   src: null = video pendiente (lo manda IK). Cuando llegue, poner la ruta (ej. 'assets/videos/unboxing-a.mp4')
   y opcionalmente un poster (imagen de portada); la tarjeta pasa sola de "Video próximamente" al reproductor. */
export const VIDEOS = {
  unboxing: [
    { id: 'unboxing-a', titulo: 'Módulo A', src: null, poster: null },
    { id: 'unboxing-b', titulo: 'Módulo B', src: null, poster: null },
  ],
  ensamble: [
    { id: 'ensamble-a', titulo: 'Módulo A', src: null, poster: null },
    { id: 'ensamble-b', titulo: 'Módulo B', src: null, poster: null },
  ],
  instalacion: [
    { id: 'instalacion-doble-superior', titulo: 'Doble superior', src: null, poster: null },
    { id: 'instalacion-doble-inferior', titulo: 'Doble inferior', src: null, poster: null },
    { id: 'instalacion-doble-vertical', titulo: 'Doble vertical', src: null, poster: null },
    { id: 'instalacion-cuadruple', titulo: 'Cuádruple', src: null, poster: null },
  ],
};

/* Lo que trae cada caja (antes sección "La caja"). */
export const CAJA = {
  medida: '93,5 × 65 cm',
  incluye: ['Piezas', 'Perchas', 'Regla', 'Bulones', 'Tornillos', 'Tarugos', 'Tapitas', 'Elástico'],
};

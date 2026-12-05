/* ====== CONFIGURACIÓN ======
   whatsapp: código de país + área + número, sin espacios ni "+".
   animate: false desactiva las animaciones por JS (hero y tween del configurador). */
export const CONFIG = {
  whatsapp: '5491136851934',          // número del cliente (tomado de la web de diseño)
  whatsappVisible: '+54 9 11 3685-1934',
  animate: true,
};

const num = String(CONFIG.whatsapp ?? '5490000000000').replace(/\D/g, '');
export const wa = (msg) => 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);

export const WA_GENERAL = wa('¡Hola! Vi la web de la iblioteka y quiero hacer una consulta.');
export const WA_SHOWROOM = wa('¡Hola! Quiero agendar una visita al showroom para ver la iblioteka.');

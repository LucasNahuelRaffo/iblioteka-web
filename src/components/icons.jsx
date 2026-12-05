/* Íconos SVG compartidos (mismos trazos que el original). */
const base = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

export const WhatsAppIcon = ({ size = 18, strokeWidth = 1.8, withHandset = true }) => (
  <svg {...base} width={size} height={size} strokeWidth={strokeWidth}>
    <path d="M20.5 11.6a8.6 8.6 0 0 1-12.7 7.6L3.5 20.5l1.4-4.1a8.6 8.6 0 1 1 15.6-4.8z" />
    {withHandset && <path d="M9 9.2c.3 1.9 2 3.9 4.3 4.6l1-1.1 1.8.8-.4 1.6c-3.4.2-7-3.3-7-6.7l1.6-.4.8 1.8z" />}
  </svg>
);

export const InstagramIcon = () => (
  <svg {...base} width="18" height="18" strokeWidth="1.8">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" />
  </svg>
);

export const MailIcon = () => (
  <svg {...base} width="18" height="18" strokeWidth="1.8">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);

export const PinIcon = () => (
  <svg {...base} width="18" height="18" strokeWidth="1.8">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

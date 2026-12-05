import { useEffect, useRef } from 'react';
import { CONFIG } from '../config.js';

export const prefersReducedMotion = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
};

/* JS animations on? (config + preferencia del sistema) */
export const jsAnimOn = () => (CONFIG.animate ?? true) && !prefersReducedMotion();

/* Reveal on scroll: agrega .in a cada .rv al entrar en pantalla, y .rv-ready al <html>
   en el primer scroll (así lo que ya está visible al cargar no parpadea). Igual que el original. */
export function useScrollReveal() {
  useEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('.rv:not(.in)').forEach((el) => io.observe(el));
    const arm = () => document.documentElement.classList.add('rv-ready');
    window.addEventListener('scroll', arm, { once: true, passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', arm); };
  }, []);
}

/* Contador animado de 0 → valor final al entrar en pantalla (threshold 0.6, 1.7s, easeOutQuart). */
export function useCountUp() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    let raf;
    const run = () => {
      const to = parseFloat(el.getAttribute('data-to')) || 0;
      const dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      const t0 = performance.now(), dur = 1700;
      const step = (now) => {
        const p = Math.min(1, Math.max(0, now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 4);
        el.textContent = (to * e).toFixed(dec).replace('.', ',');
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(); io.unobserve(e.target); } }), { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}

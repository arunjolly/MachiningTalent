'use client';

import { useEffect, useRef } from 'react';

export default function Impeller() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const figure = canvas.parentElement;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dispose,
      cancelled = false;
    async function refresh() {
      dispose?.();
      dispose = undefined;
      if (motion.matches) return;
      try {
        const { mountImpeller } = await import('./turbine');
        if (!cancelled && !motion.matches && !dispose) {
          dispose = mountImpeller(canvas, canvas.closest('.story'));
        }
      } catch {
        delete figure.dataset.ready;
      }
    }
    function fallback() {
      delete figure.dataset.ready;
    }
    refresh();
    motion.addEventListener('change', refresh);
    canvas.addEventListener('webglcontextlost', fallback);
    return () => {
      cancelled = true;
      motion.removeEventListener('change', refresh);
      canvas.removeEventListener('webglcontextlost', fallback);
      dispose?.();
    };
  }, []);

  return (
    <figure
      className="assembly"
      role="img"
      aria-label="Machined turbine impeller with alternating full and splitter blades"
    >
      <div className="dial" />
      <canvas ref={ref} aria-hidden="true" />
      <figcaption>Fig. 01 &nbsp; / &nbsp; Turbine impeller</figcaption>
    </figure>
  );
}

'use client';

import { useEffect, useRef } from 'react';

const models = {
  impeller: {
    load: () => import('./turbine'),
    label: 'Machined turbine impeller with alternating full and splitter blades',
    caption: 'Turbine impeller',
    number: '01',
  },
  gearbox: {
    load: () => import('./gearbox'),
    label: 'Cutaway planetary gearbox with three planet gears around a central sun gear',
    caption: 'Planetary gearbox',
    number: '02',
  },
  chuck: {
    load: () => import('./chuck'),
    label: 'Three-jaw CNC power chuck with stepped jaws, a hollow draw sleeve and a mounting flange',
    caption: 'CNC power chuck',
    number: '03',
  },
};

export default function Assembly({ part }) {
  const model = models[part];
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
        const { mount } = await model.load();
        if (!cancelled && !motion.matches && !dispose) {
          dispose = mount(canvas);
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
  }, [model]);

  return (
    <figure className="assembly" role="img" aria-label={model.label} data-part={part}>
      <div className="dial" />
      <canvas ref={ref} aria-hidden="true" />
      <figcaption>
        Fig. {model.number} &nbsp; / &nbsp; {model.caption}
      </figcaption>
    </figure>
  );
}

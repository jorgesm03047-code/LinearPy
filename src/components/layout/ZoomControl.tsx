import { useEffect, useRef, useState } from 'react';

const MIN = 100;
const MAX = 200;
const STEP = 25;
const STORAGE_KEY = 'linearpy:zoom';

export function ZoomControl() {
  const [size, setSize] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      if (saved >= MIN && saved <= MAX && saved % STEP === 0) return saved;
    } catch {
      // Conserva el tamaño predeterminado si el almacenamiento está deshabilitado.
    }
    return MIN;
  });
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = size === MIN ? '' : `${size}%`;
    try {
      localStorage.setItem(STORAGE_KEY, String(size));
    } catch {
      // El zoom permanece activo durante la sesión.
    }
    return () => {
      root.style.fontSize = '';
    };
  }, [size]);

  return (
    <details
      className="zoom-control"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false;
          summary.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
    >
      <summary ref={summary} className="btn btn-outline">
        Zoom
      </summary>
      <div className="zoom-panel">
        <p>
          Tamaño de lectura <output aria-live="polite">{size}%</output>
        </p>
        <button
          type="button"
          className="btn btn-outline"
          aria-disabled={size === MAX}
          onClick={() => setSize((value) => Math.min(MAX, value + STEP))}
        >
          Aumentar
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-disabled={size === MIN}
          onClick={() => setSize((value) => Math.max(MIN, value - STEP))}
        >
          Reducir
        </button>
        <button type="button" className="btn btn-outline" onClick={() => setSize(MIN)}>
          Restablecer
        </button>
      </div>
    </details>
  );
}

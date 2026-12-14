import { useEffect, useState } from 'react';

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
    <div className="zoom-control" role="group" aria-label="Zoom">
      <button
        type="button"
        className="zoom-step"
        aria-label="Reducir zoom"
        aria-disabled={size === MIN}
        onClick={() => setSize((value) => Math.max(MIN, value - STEP))}
      >
        −
      </button>
      <button
        type="button"
        className="zoom-reset"
        aria-label={`Zoom ${size} %. Restablecer tamaño`}
        onClick={() => setSize(MIN)}
      >
        {size}%
      </button>
      <button
        type="button"
        className="zoom-step"
        aria-label="Aumentar zoom"
        aria-disabled={size === MAX}
        onClick={() => setSize((value) => Math.min(MAX, value + STEP))}
      >
        +
      </button>
      <span className="sr-only" role="status">
        Zoom {size} %
      </span>
    </div>
  );
}

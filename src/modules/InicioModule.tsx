import { useState, type MouseEvent } from 'react';
import { buildHash, type RouteId } from '../core/share';
import { TOPICS } from '../core/topics';

export function InicioModule({
  onNavigate,
}: {
  onNavigate: (route: RouteId, openSystems?: boolean) => void;
}) {
  const [shear, setShear] = useState(1);
  const point = (x: number, y: number) => `${120 + (x + shear * y) * 68},${225 - y * 68}`;
  const navigate = (event: MouseEvent<HTMLAnchorElement>, route: RouteId, openSystems = false) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    onNavigate(route, openSystems);
  };
  return (
    <div className="home">
      <section className="home-intro" aria-labelledby="home-title">
        <h1 id="home-title">Resuelve ejercicios de álgebra lineal paso a paso.</h1>
        <p>
          Introduce tus vectores o matrices, revisa cómo se obtiene el resultado y explora
          transformaciones en 2D y 3D.
        </p>
        <div className="home-actions">
          <a
            className="btn btn-primary"
            href="#/matrices?modo=sistemas"
            onClick={(e) => navigate(e, 'matrices', true)}
          >
            Probar un sistema de ecuaciones
          </a>
          <a
            className="btn btn-outline"
            href="#temas"
            onClick={(event) => {
              event.preventDefault();
              const topics = document.getElementById('temas');
              topics?.focus();
              topics?.scrollIntoView({ block: 'start' });
            }}
          >
            Explorar temas
          </a>
        </div>
      </section>
      <section id="temas" className="home-topics" tabIndex={-1} aria-labelledby="topics-title">
        <h2 id="topics-title">Temas de álgebra lineal</h2>
        <ul>
          {TOPICS.map((topic) => (
            <li key={topic.id}>
              <a href={buildHash(topic.id)} onClick={(event) => navigate(event, topic.id)}>
                <span className="topic-mark" aria-hidden="true">
                  {topic.mark}
                </span>
                <div>
                  <h3>{topic.title}</h3>
                  <p>{topic.action}</p>
                </div>
                <span className="topic-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="home-experiment" aria-labelledby="experiment-title">
        <div className="experiment-header">
          <h2 id="experiment-title">Prueba una transformación lineal</h2>
          <p>Mueve el control y observa cómo se inclinan los lados del cuadrado.</p>
        </div>
        <svg
          viewBox="0 0 420 320"
          role="img"
          aria-label={`Cizallamiento del cuadrado unitario con factor ${shear}`}
        >
          <defs>
            <pattern id="home-grid" width="34" height="34" patternUnits="userSpaceOnUse">
              <path d="M 34 0 L 0 0 0 34" fill="none" stroke="#e8edf0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="420" height="320" fill="url(#home-grid)" />
          <path d="M 35 225 H 390 M 120 295 V 30" stroke="#b7c4cc" fill="none" />
          <text x="389" y="244" fill="#667582" fontSize="12">
            x
          </text>
          <text x="104" y="30" fill="#667582" fontSize="12">
            y
          </text>
          <rect
            x="120"
            y="157"
            width="68"
            height="68"
            fill="#eff3f5"
            stroke="#aebcc5"
            strokeDasharray="5 4"
          />
          <polygon
            points={[point(0, 0), point(1, 0), point(1, 1), point(0, 1)].join(' ')}
            fill="#dbeaf2"
            stroke="#176184"
            strokeWidth="2"
          />
          <path d={`M ${point(0, 0)} L ${point(0, 1)}`} stroke="#dc8307" strokeWidth="3" />
          <circle cx="120" cy="225" r="4" fill="#176184" />
          <text x="102" y="245" fontSize="12" fill="#667582">
            0
          </text>
        </svg>
        <div className="experiment-footer">
          <label className="experiment-slider" htmlFor="home-shear-factor">
            Cizallamiento <output aria-hidden="true">k = {shear}</output>
            <input
              id="home-shear-factor"
              type="range"
              min="-1"
              max="2"
              step="0.1"
              value={shear}
              onChange={(e) => setShear(Number(e.target.value))}
            />
          </label>
        </div>
      </section>
      <section className="home-tools" aria-labelledby="tools-title">
        <h2 id="tools-title">Herramientas</h2>
        <div>
          <a href="#/matrices" onClick={(event) => navigate(event, 'matrices')}>
            Matrices y sistemas
          </a>
          <a href="#/referencias" onClick={(event) => navigate(event, 'referencias')}>
            Biblioteca
          </a>
        </div>
      </section>
    </div>
  );
}

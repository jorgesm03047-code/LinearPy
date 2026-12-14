import { useState } from 'react';
import { buildHash, type RouteId } from '../core/share';

const RESOURCES = [
  {
    id: 'vectores',
    title: 'Vectores y geometría',
    mark: '↗',
    description: 'Operaciones, rectas y planos',
    videos: [
      {
        title: 'Vectores: qué son y para qué sirven',
        url: 'https://www.youtube.com/watch?v=fNk_zzaMoSs',
        author: '3Blue1Brown',
        description:
          'Introducción visual a los vectores desde múltiples perspectivas: geométrica, matricial y algebraica en el espacio euclidiano.',
      },
      {
        title: 'Producto punto y producto cruz',
        url: 'https://www.youtube.com/watch?v=LyGKycYT2v0',
        author: '3Blue1Brown',
        description:
          'Visualización del producto escalar como proyección y del producto vectorial como área orientada del paralelogramo.',
      },
      {
        title: 'Ecuaciones de rectas y planos en el espacio',
        url: 'https://www.youtube.com/watch?v=_MVr1-ys1cs',
        author: 'Professor Leonard',
        description:
          'Derivación detallada paso a paso de la ecuación vectorial, paramétrica y simétrica de la recta y de la ecuación general del plano.',
      },
    ],
  },
  {
    id: 'espacios',
    title: 'Espacios vectoriales',
    mark: '⊂',
    description: 'Combinaciones lineales y bases',
    videos: [
      {
        title: 'Combinaciones lineales, span y bases',
        url: 'https://www.youtube.com/watch?v=k7RM-ot2NWY',
        author: '3Blue1Brown',
        description:
          'Intuición geométrica del espacio generado por un conjunto de vectores y significado fundamental de una base.',
      },
    ],
  },
  {
    id: 'matrices',
    title: 'Matrices y sistemas',
    mark: '▦',
    description: 'Métodos de resolución',
    videos: [
      {
        title: 'Eliminación Gaussiana y método de Gauss-Jordan',
        url: 'https://www.youtube.com/watch?v=eYSASx8_nyg',
        author: 'Khan Academy',
        description:
          'Procedimiento riguroso de operaciones elementales por fila para obtener la forma escalonada reducida (RREF).',
      },
      {
        title: 'Determinantes y factor de escala de áreas',
        url: 'https://www.youtube.com/watch?v=Ip3X9LOh2dk',
        author: '3Blue1Brown',
        description:
          'Interpretación geométrica del determinante como el factor por el cual una matriz escala áreas o volúmenes.',
      },
      {
        title: 'Matriz inversa y sistemas de ecuaciones',
        url: 'https://www.youtube.com/watch?v=uQhTuRlWMxw',
        author: '3Blue1Brown',
        description:
          'Condición de invertibilidad y relación directa con la unicidad de solución de un sistema lineal.',
      },
    ],
  },
  {
    id: 'transformaciones',
    title: 'Transformaciones lineales',
    mark: '↔',
    description: 'Cómo actúan las matrices',
    videos: [
      {
        title: 'Transformaciones lineales',
        url: 'https://www.youtube.com/watch?v=kYB8IZa5AuE',
        author: '3Blue1Brown',
        description:
          'Animación de cómo las matrices transforman el plano preservando el origen y la condición de paralelismo de las líneas de cuadrícula.',
      },
      {
        title: 'Núcleo (Kernel), Imagen y Teorema de la Dimensión',
        url: 'https://www.youtube.com/watch?v=JVDrlTdzxiI',
        author: 'MIT OpenCourseWare',
        description:
          'Gilbert Strang explica la relación fundamental Rango-Nulidad y la estructura de los cuatro subespacios fundamentales.',
      },
    ],
  },
  {
    id: 'diagonalizacion',
    title: 'Valores y vectores propios',
    mark: 'λ',
    description: 'Direcciones propias y diagonalización',
    videos: [
      {
        title: 'Autovalores y Autovectores',
        url: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
        author: '3Blue1Brown',
        description:
          'Explicación visual de los ejes invariantes bajo transformaciones y el significado geométrico del autovalor.',
      },
      {
        title: 'Diagonalización de Matrices y Descomposición A = P D P⁻¹',
        url: 'https://www.youtube.com/watch?v=mB5HXBCKcEI',
        author: 'Professor Leonard',
        description:
          'Construcción explícita de la matriz modal P, la matriz diagonal D y diagnóstico de matrices defectivas.',
      },
    ],
  },
] as const;
type TopicId = (typeof RESOURCES)[number]['id'];

export function ReferenciasModule({ onNavigate }: { onNavigate: (route: RouteId) => void }) {
  const [selected, setSelected] = useState<TopicId | 'todos'>('todos');
  const topics = selected === 'todos' ? RESOURCES : RESOURCES.filter(({ id }) => id === selected);
  return (
    <div className="library">
      <header className="library-intro">
        <h1>Biblioteca de álgebra lineal</h1>
        <p>Repasa un concepto con un video y llévalo a la práctica en LinearPy.</p>
      </header>
      <div className="library-filter" role="group" aria-label="Filtrar recursos por tema">
        <button
          type="button"
          aria-pressed={selected === 'todos'}
          onClick={() => setSelected('todos')}
        >
          Todos
        </button>
        {RESOURCES.map(({ id, title }) => (
          <button
            type="button"
            key={id}
            aria-pressed={selected === id}
            onClick={() => setSelected(id)}
          >
            {title}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {selected === 'todos' ? 'Mostrando todos los temas' : `Mostrando ${topics[0].title}`}
      </p>
      <div className="library-topics">
        {topics.map(({ id, title, mark, description, videos }) => (
          <section key={id} className="library-topic" aria-labelledby={`library-${id}`}>
            <header className="library-topic-heading">
              <span className="library-symbol" aria-hidden="true">
                {mark}
              </span>
              <div>
                <h2 id={`library-${id}`}>{title}</h2>
                <p>{description}</p>
              </div>
              <a
                href={buildHash(id)}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  )
                    return;
                  event.preventDefault();
                  onNavigate(id);
                }}
              >
                Practicar <span className="sr-only">{title}</span>
                <span aria-hidden="true"> →</span>
              </a>
            </header>
            <ul className="library-videos">
              {videos.map((video) => (
                <li key={video.url}>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="library-video"
                  >
                    <span className="library-author">
                      <span aria-hidden="true" className="library-play" />
                      {video.author}
                    </span>
                    <h3>{video.title}</h3>
                    <p>{video.description}</p>
                    <span className="sr-only">Abre un video en una pestaña nueva</span>
                    <span className="library-external" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

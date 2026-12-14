import { useId, useMemo } from 'react';
import { StepAccordion } from '../components/math/StepAccordion';
import { Note, Result, Workbench } from '../components/ui/Workspace';
import { DEFAULT_RANK, type PageRankState } from '../core/exercise';
import { ratLatex, vectorLatex } from '../core/matrix';
import { PAGE_NAMES, rankPages } from '../core/study';

const POSITIONS = [
  [65, 58],
  [235, 58],
  [235, 177],
  [65, 177],
];
const formatPercent = new Intl.NumberFormat('es-MX', {
  style: 'percent',
  maximumFractionDigits: 2,
});

function RankGraph({ links, scores }: { links: boolean[][]; scores: number[] }) {
  const arrow = useId();
  return (
    <svg
      className="rank-graph"
      viewBox="0 0 300 235"
      role="img"
      aria-label="Red de páginas A, B, C y D. Las flechas indican los enlaces y el tamaño de cada círculo indica la puntuación."
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#52768c" />
        </marker>
      </defs>
      {links.flatMap((row, source) =>
        row.map((active, target) => {
          if (!active) return null;
          const [x, y] = POSITIONS[source];
          const [toX, toY] = POSITIONS[target];
          const length = Math.hypot(toX - x, toY - y);
          const dx = (toX - x) / length;
          const dy = (toY - y) / length;
          const start = 19 + 18 * scores[source];
          const end = 22 + 18 * scores[target];
          const offset = links[target][source] ? 12 : 0;
          return (
            <path
              key={`${source}-${target}`}
              d={`M${x + dx * start},${y + dy * start} Q${(x + toX) / 2 - dy * offset},${(y + toY) / 2 + dx * offset} ${toX - dx * end},${toY - dy * end}`}
              fill="none"
              stroke="#52768c"
              strokeWidth="2"
              markerEnd={`url(#${arrow})`}
            />
          );
        }),
      )}
      {POSITIONS.map(([cx, cy], i) => (
        <g key={PAGE_NAMES[i]}>
          <circle
            cx={cx}
            cy={cy}
            r={18 + 18 * scores[i]}
            fill="#e0eaf0"
            stroke="#145779"
            strokeWidth="2"
          />
          <text x={cx} y={cy} dy=".33em" textAnchor="middle" fontSize="16" fill="#1c3443">
            {PAGE_NAMES[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function PageRankModule({
  state,
  onChange,
}: {
  state: PageRankState;
  onChange: (state: PageRankState) => void;
}) {
  const result = useMemo(
    () => rankPages(state.links, state.iterations),
    [state.links, state.iterations],
  );
  const scores = result.scores.map((score) => score.toNumber());
  return (
    <Workbench>
      <aside className="editor-panel">
        <div className="panel-heading">
          <h2>Enlaces de la red</h2>
          <button type="button" className="text-button" onClick={() => onChange(DEFAULT_RANK)}>
            Restablecer
          </button>
        </div>
        <div className="rank-links">
          {PAGE_NAMES.map((page, source) => (
            <fieldset key={page}>
              <legend>Desde {page}</legend>
              {PAGE_NAMES.map(
                (destination, target) =>
                  source !== target && (
                    <label key={destination} className="checkbox-control">
                      <input
                        type="checkbox"
                        checked={state.links[source][target]}
                        onChange={(event) => {
                          const links = state.links.map((row) => [...row]);
                          links[source][target] = event.target.checked;
                          onChange({ ...state, links });
                        }}
                      />
                      {page} → {destination}
                    </label>
                  ),
              )}
            </fieldset>
          ))}
        </div>
        <label className="slider-control" htmlFor="pagerank-iterations">
          <span>
            Iteraciones <output aria-hidden="true">{state.iterations}</output>
          </span>
          <input
            id="pagerank-iterations"
            type="range"
            min={0}
            max={20}
            value={state.iterations}
            onChange={(e) => onChange({ ...state, iterations: Number(e.target.value) })}
          />
        </label>
        <Note>
          En cada paso se sigue un enlace con probabilidad del 85 %. El resto se reparte entre las
          cuatro páginas.
        </Note>
      </aside>
      <div className="results-column">
        <RankGraph links={state.links} scores={scores} />
        <Result
          label={`Puntuaciones después de ${state.iterations} ${state.iterations === 1 ? 'iteración' : 'iteraciones'}`}
        >
          <div className="result-metrics">
            {scores.map((score, i) => (
              <span key={PAGE_NAMES[i]}>
                Página {PAGE_NAMES[i]} <strong>{formatPercent.format(score)}</strong>
              </span>
            ))}
          </div>
          <p>Porcentajes redondeados. El cálculo de cada iteración usa fracciones exactas.</p>
        </Result>
        <StepAccordion
          title="Cómo se calcula PageRank"
          steps={[
            {
              title: 'Construye la matriz de transición',
              detail:
                'Cada columna representa una página de origen y suma 1. Una página sin enlaces reparte su probabilidad por igual.',
              math: [`M = ${ratLatex(result.transition)}`],
            },
            {
              title:
                state.iterations === 0
                  ? 'Comienza con la misma puntuación en todas las páginas'
                  : 'Multiplica por la matriz en cada iteración',
              detail:
                'Cuando las puntuaciones se estabilizan, el vector cumple r = Mr. Es un vector propio asociado al valor propio 1.',
              math:
                state.iterations === 0
                  ? [`r_0 = ${vectorLatex(result.scores)}`]
                  : [
                      `r_{${state.iterations - 1}} = ${vectorLatex(result.previous)}`,
                      `r_{${state.iterations}} = Mr_{${state.iterations - 1}} = ${vectorLatex(result.scores)}`,
                    ],
            },
          ]}
        />
      </div>
    </Workbench>
  );
}

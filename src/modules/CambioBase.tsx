import { useMemo } from 'react';
import { MatrixGrid } from '../components/math/MatrixGrid';
import { Latex } from '../components/math/Latex';
import { StepAccordion } from '../components/math/StepAccordion';
import { EmptyResult, Note, Result, Workbench } from '../components/ui/Workspace';
import { DEFAULT_BASES, type BasisState } from '../core/exercise';
import { parseGrid, ratLatex } from '../core/matrix';
import { changeBasis } from '../core/study';

export function CambioBase({
  state,
  onChange,
}: {
  state: BasisState;
  onChange: (state: BasisState) => void;
}) {
  const size = state.from.length;
  const result = useMemo(() => {
    const from = parseGrid(state.from).matrix;
    const to = parseGrid(state.to).matrix;
    const coordinates = parseGrid(state.coordinates).matrix;
    const transform = parseGrid(state.transform).matrix;
    return from && to && coordinates && transform
      ? changeBasis(from, to, coordinates, transform)
      : null;
  }, [state]);
  const resize = (next: number) => {
    const resizeSquare = (matrix: string[][]) =>
      Array.from({ length: next }, (_, i) =>
        Array.from({ length: next }, (_, j) => matrix[i]?.[j] ?? (i === j ? '1' : '0')),
      );
    onChange({
      from: resizeSquare(state.from),
      to: resizeSquare(state.to),
      coordinates: Array.from({ length: next }, (_, i) => state.coordinates[i] ?? ['0']),
      transform: resizeSquare(state.transform),
    });
  };

  return (
    <Workbench>
      <aside className="editor-panel">
        <div className="panel-heading">
          <h2>Bases y coordenadas</h2>
          <button type="button" className="text-button" onClick={() => onChange(DEFAULT_BASES)}>
            Restablecer
          </button>
        </div>
        <label className="control-label">
          Dimensión del espacio
          <select value={size} onChange={(e) => resize(Number(e.target.value))}>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </label>
        <Note>
          Escribe los vectores de cada base por columnas. La transformación inicial está expresada
          en A.
        </Note>
        <div className="study-fields">
          {(
            [
              ['from', 'Base A'],
              ['to', 'Base B'],
              ['coordinates', 'Coordenadas de v en A'],
              ['transform', 'Matriz de T en A'],
            ] as const
          ).map(([key, label]) => (
            <section key={key}>
              <h3>{label}</h3>
              <MatrixGrid
                grid={state[key]}
                onChange={(grid) => onChange({ ...state, [key]: grid })}
                label={label}
                allowResize={false}
              />
            </section>
          ))}
        </div>
      </aside>
      <div className="results-column">
        {!result ? (
          <EmptyResult />
        ) : result.invalid !== null ? (
          <Note warning>
            Revisa {result.invalid === 'A y B' ? 'las bases A y B' : `la base ${result.invalid}`}.
            Cada base necesita columnas linealmente independientes.
          </Note>
        ) : (
          <>
            <Result
              label="El mismo vector en la base B"
              math={`[v]_B = ${ratLatex(result.toCoordinates)}`}
            />
            <Result
              label="La misma transformación en la base B"
              math={`[T]_B = ${ratLatex(result.transformed)}`}
            >
              <Latex math={`P_{B\\leftarrow A} = ${ratLatex(result.transition)}`} block />
            </Result>
            <StepAccordion steps={result.steps} title="Cambio de base paso a paso" />
          </>
        )}
      </div>
    </Workbench>
  );
}

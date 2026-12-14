import { useMemo } from 'react';
import { Latex } from '../components/math/Latex';
import { MatrixGrid } from '../components/math/MatrixGrid';
import { StepAccordion } from '../components/math/StepAccordion';
import { EmptyResult, Note, Result, Workbench } from '../components/ui/Workspace';
import { DEFAULT_MATRIX_IMAGE, type ImageMatrixState } from '../core/exercise';
import { parseGrid, ratLatex, vectorLatex } from '../core/matrix';
import { analyzeSpan } from '../core/study';
import { solutionSetLatex, systemEquationsLatex } from '../core/systems';

export function ImagenMatriz({
  state,
  onChange,
}: {
  state: ImageMatrixState;
  onChange: (state: ImageMatrixState) => void;
}) {
  const result = useMemo(() => {
    const a = parseGrid(state.grid).matrix;
    const y = parseGrid(state.target).matrix;
    return a && y ? analyzeSpan(a, y) : null;
  }, [state.grid, state.target]);
  const rank = result?.basis.length ?? 0;
  const belongs = result?.system.kind !== 'incompatible';
  const image = result?.basis.length
    ? `\\operatorname{span}\\left\\{${result.basis.map(vectorLatex).join(',\\;')}\\right\\}`
    : '\\{\\vec{0}\\}';

  return (
    <Workbench>
      <aside className="editor-panel">
        <div className="panel-heading">
          <h2>Matriz de la transformación</h2>
          <button
            type="button"
            className="text-button"
            onClick={() => onChange(DEFAULT_MATRIX_IMAGE)}
          >
            Restablecer
          </button>
        </div>
        <MatrixGrid
          grid={state.grid}
          onChange={(grid) =>
            onChange({ grid, target: grid.map((_, index) => state.target[index] ?? ['0']) })
          }
          label="Matriz A"
          minCols={1}
          presets={[
            { label: 'Imagen de dimensión 1', values: DEFAULT_MATRIX_IMAGE.grid },
            {
              label: 'Imagen de dimensión 2',
              values: [
                ['1', '0'],
                ['0', '1'],
                ['0', '0'],
              ],
            },
          ]}
        />
        <Note>
          Las columnas de A generan la imagen. Cada fila corresponde a una componente de salida.
        </Note>
        <h3>Vector de salida y</h3>
        <MatrixGrid
          grid={state.target}
          onChange={(target) => onChange({ ...state, target })}
          label="Vector de salida y"
          allowResize={false}
        />
      </aside>
      <div className="results-column">
        {result ? (
          <>
            <Result label="Imagen de A" math={`\\operatorname{Im}(A) = ${image}`}>
              <p>Dimensión de la imagen (rango): {rank}.</p>
            </Result>
            <Result
              label={
                belongs ? 'El vector pertenece a la imagen' : 'El vector está fuera de la imagen'
              }
            >
              <p>
                {belongs
                  ? 'Existe al menos una preimagen x que satisface Ax = y.'
                  : 'El sistema Ax = y es incompatible.'}
              </p>
              {belongs && <Latex math={systemEquationsLatex(result.system)} block />}
              <Latex math={solutionSetLatex(result.system, 'S')} block />
              {result.system.kind === 'infinitas' && (
                <p>Cada parámetro puede tomar cualquier valor real.</p>
              )}
            </Result>
            <StepAccordion
              title="Cómo se obtiene la imagen y la preimagen"
              steps={[
                {
                  title: 'Forma el sistema Ax = y',
                  detail:
                    'Añade y a la última columna. Trabaja con la parte izquierda para localizar los pivotes.',
                  math: [`[A\\mid y] = ${ratLatex(result.augmented, { augment: 1 })}`],
                },
                ...result.system.reduction.steps,
                {
                  title: 'Toma las columnas pivote de la matriz original',
                  detail: rank
                    ? `Posiciones pivote: ${result.system.reduction.pivots.map((index) => index + 1).join(', ')}. Esas columnas forman una base de la imagen.`
                    : 'El rango es cero, la base es vacía y la imagen solo contiene al vector cero.',
                  math: [`\\operatorname{Im}(A) = ${image}`],
                  tone: 'result',
                },
              ]}
            />
          </>
        ) : (
          <EmptyResult />
        )}
      </div>
    </Workbench>
  );
}

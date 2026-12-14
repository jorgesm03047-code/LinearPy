import { useMemo } from 'react';
import { MatrixGrid } from '../components/math/MatrixGrid';
import { Latex } from '../components/math/Latex';
import { StepAccordion } from '../components/math/StepAccordion';
import {
  EmptyResult,
  ModuleHeading,
  Note,
  Result,
  Tabs,
  Workbench,
} from '../components/ui/Workspace';
import { DEFAULTS, useExercise, type ModuleProps } from '../core/exercise';
import { parseGrid, ratLatex, vectorLatex } from '../core/matrix';
import { analyzeSpan, gramSchmidt } from '../core/study';
import { solutionSetLatex, systemEquationsLatex } from '../core/systems';

export function EspaciosModule(props: ModuleProps) {
  const [state, update] = useExercise('espacios', props);
  const isGram = state.tab === 'gram';
  const generators = useMemo(() => parseGrid(state.generators).matrix, [state.generators]);
  const target = useMemo(() => parseGrid(state.target).matrix, [state.target]);
  const span = useMemo(
    () => (!isGram && generators && target ? analyzeSpan(generators, target) : null),
    [isGram, generators, target],
  );
  const gram = useMemo(
    () => (isGram && generators ? gramSchmidt(generators, state.normalize) : null),
    [isGram, generators, state.normalize],
  );
  const basis = gram?.displayedBasis ?? span?.basis.map(vectorLatex) ?? [];
  const basisLatex = basis.length ? `\\left\\{${basis.join(',\\;')}\\right\\}` : '\\varnothing';

  return (
    <div>
      <ModuleHeading section="Temas" title="Espacios vectoriales">
        Comprueba qué generan tus vectores y elige una base para describir ese subespacio.
      </ModuleHeading>
      <Tabs
        value={state.tab}
        onChange={(tab) => update({ tab })}
        items={[
          { id: 'combinaciones', label: 'Combinaciones y bases' },
          { id: 'gram', label: 'Gram–Schmidt' },
        ]}
      />
      <Workbench>
        <aside className="editor-panel">
          <div className="panel-heading">
            <h2>Vectores generadores</h2>
            <button
              type="button"
              className="text-button"
              onClick={() => update({ ...DEFAULTS.espacios, tab: state.tab })}
            >
              Restablecer
            </button>
          </div>
          <MatrixGrid
            grid={state.generators}
            onChange={(grid) =>
              update({
                generators: grid,
                target: grid.map((_, i) => state.target[i] ?? ['0']),
              })
            }
            label="Vectores generadores"
            minCols={1}
          />
          <Note>Cada columna es un vector. Cada fila contiene una componente.</Note>
          {isGram ? (
            <label className="checkbox-control">
              <input
                type="checkbox"
                checked={state.normalize}
                onChange={(e) => update({ normalize: e.target.checked })}
              />
              Normalizar para obtener longitud 1
            </label>
          ) : (
            <>
              <h3>Vector que quieres comprobar</h3>
              <MatrixGrid
                grid={state.target}
                onChange={(target) => update({ target })}
                label="Vector objetivo"
                allowResize={false}
              />
            </>
          )}
        </aside>
        <div className="results-column">
          {gram || span ? (
            <>
              <Result
                label={
                  isGram
                    ? state.normalize
                      ? 'Base ortonormal exacta'
                      : 'Base ortogonal exacta'
                    : 'Base del subespacio generado'
                }
                math={basisLatex}
              >
                <p>Dimensión del subespacio: {basis.length}.</p>
                {basis.length === 0 && <p>Los generadores solo producen el vector cero.</p>}
              </Result>
              {span && (
                <>
                  <Result
                    label={
                      span.system.kind === 'incompatible'
                        ? 'El vector está fuera del subespacio'
                        : 'El vector es una combinación lineal'
                    }
                  >
                    {span.system.solution.length > 0 && (
                      <Latex math={systemEquationsLatex(span.system, 'c')} block />
                    )}
                    <Latex math={solutionSetLatex(span.system)} block />
                    <p>
                      {span.system.kind === 'incompatible'
                        ? 'No hay coeficientes que produzcan el vector objetivo.'
                        : 'S es el conjunto de coeficientes que producen el vector objetivo.'}
                    </p>
                    {span.system.kind === 'infinitas' && (
                      <p>Cada parámetro puede tomar cualquier valor real.</p>
                    )}
                  </Result>
                  <StepAccordion
                    steps={[
                      {
                        title: 'Construye el sistema de la combinación lineal',
                        detail: 'Coloca el vector objetivo al final para plantear Gc = v.',
                        math: [`[G\\mid v] = ${ratLatex(span.augmented, { augment: 1 })}`],
                      },
                      ...span.system.reduction.steps,
                      {
                        title: 'Escoge los generadores de la base',
                        detail: span.basis.length
                          ? `Las columnas pivote son ${span.system.reduction.pivots.map((index) => index + 1).join(', ')}. Toma esos vectores de la matriz original.`
                          : 'No hay columnas pivote. El subespacio formado solo por el cero tiene base vacía.',
                        math: [basisLatex],
                        tone: 'result',
                      },
                    ]}
                  />
                </>
              )}
              {gram && <StepAccordion steps={gram.steps} title="Ortogonalización paso a paso" />}
            </>
          ) : (
            <EmptyResult />
          )}
        </div>
      </Workbench>
    </div>
  );
}

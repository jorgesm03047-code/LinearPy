import type { RouteId } from './share';
import type { Lab2DParams } from './transformations';

export interface VectorState {
  tab: 'operaciones' | 'rectas' | 'lab';
  operation?: 'norma' | 'punto' | 'cruz' | 'unitario';
  u: string[];
  v: string[];
  p0: string[];
  d: string[];
}
export interface MatrixState {
  tab: 'operaciones' | 'sel' | 'li';
  operation?: 'gauss' | 'det' | 'inv';
  matrixGrid: string[][];
  selGrid: string[][];
  liGrid: string[][];
}
export interface TransformState {
  tab: 'subespacios' | 'lab' | 'bases' | 'imagen';
  tfGrid: string[][];
  labParams: Lab2DParams;
  bases?: BasisState;
  imageMatrix?: ImageMatrixState;
}
export interface BasisState {
  from: string[][];
  to: string[][];
  coordinates: string[][];
  transform: string[][];
}
export interface ImageMatrixState {
  grid: string[][];
  target: string[][];
}
export interface SpacesState {
  tab: 'combinaciones' | 'gram';
  generators: string[][];
  target: string[][];
  normalize: boolean;
}
export interface PageRankState {
  links: boolean[][];
  iterations: number;
}
export interface EigenState {
  grid: string[][];
  tab?: 'diagonalizacion' | 'pagerank';
  pageRank?: PageRankState;
}
export interface Exercises {
  vectores: VectorState;
  matrices: MatrixState;
  espacios: SpacesState;
  transformaciones: TransformState;
  diagonalizacion: EigenState;
}
export type ExerciseRoute = keyof Exercises;
export interface ModuleProps {
  initialState?: unknown;
  onStateChange: (state: unknown) => void;
}
export const DEFAULT_BASES: BasisState = {
  from: [
    ['1', '0'],
    ['0', '1'],
  ],
  to: [
    ['1', '1'],
    ['1', '-1'],
  ],
  coordinates: [['3'], ['1']],
  transform: [
    ['2', '0'],
    ['0', '1'],
  ],
};
export const DEFAULT_MATRIX_IMAGE: ImageMatrixState = {
  grid: [
    ['1', '2'],
    ['2', '4'],
    ['0', '0'],
  ],
  target: [['2'], ['4'], ['0']],
};
export const DEFAULT_RANK: PageRankState = {
  links: [
    [false, true, true, false],
    [false, false, true, false],
    [true, false, false, false],
    [false, false, true, false],
  ],
  iterations: 1,
};
export const DEFAULTS: Exercises = {
  vectores: {
    tab: 'operaciones',
    u: ['1', '2', '3'],
    v: ['4', '5', '6'],
    p0: ['1', '-1', '2'],
    d: ['3', '1', '-2'],
  },
  matrices: {
    tab: 'operaciones',
    matrixGrid: [
      ['2', '1', '3'],
      ['0', '-1', '4'],
      ['1', '2', '0'],
    ],
    selGrid: [
      ['1', '1', '2', '9'],
      ['2', '4', '-3', '1'],
      ['3', '6', '-5', '0'],
    ],
    liGrid: [
      ['1', '2', '3'],
      ['2', '4', '6'],
      ['1', '0', '1'],
    ],
  },
  espacios: {
    tab: 'combinaciones',
    generators: [
      ['1', '0', '2'],
      ['0', '1', '3'],
      ['1', '1', '5'],
    ],
    target: [['3'], ['4'], ['7']],
    normalize: false,
  },
  transformaciones: {
    tab: 'subespacios',
    tfGrid: [
      ['1', '2', '0'],
      ['0', '1', '1'],
    ],
    labParams: { angle: 0, scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, reflect: false },
  },
  diagonalizacion: {
    grid: [
      ['4', '1'],
      ['2', '3'],
    ],
  },
};
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const cell = (v: unknown): v is string => typeof v === 'string' && v.length <= 32;
const grid = (v: unknown, minCols = 2): v is string[][] =>
  Array.isArray(v) &&
  v.length >= 2 &&
  v.length <= 5 &&
  v.every(
    (row) =>
      Array.isArray(row) &&
      row.length >= minCols &&
      row.length <= 5 &&
      row.length === v[0].length &&
      row.every(cell),
  );
const vector = (v: unknown): v is string[] => Array.isArray(v) && v.length === 3 && v.every(cell);
const tab = (v: unknown, allowed: string[]) => typeof v === 'string' && allowed.includes(v);
const coordinateColumn = (value: unknown, size: number) =>
  grid(value, 1) && value.length === size && value[0].length === 1;
const between = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

function validBases(value: unknown) {
  if (!object(value) || !grid(value.from) || value.from.length > 3) return false;
  const size = value.from.length;
  return (
    [value.from, value.to, value.transform].every(
      (matrix) => grid(matrix) && matrix.length === size && matrix[0].length === size,
    ) && coordinateColumn(value.coordinates, size)
  );
}

function validPageRank(value: unknown) {
  return (
    object(value) &&
    between(value.iterations, 0, 20) &&
    Number.isInteger(value.iterations) &&
    Array.isArray(value.links) &&
    value.links.length === 4 &&
    value.links.every(
      (row, i) =>
        Array.isArray(row) &&
        row.length === 4 &&
        row.every((link, j) => typeof link === 'boolean' && (i !== j || !link)),
    )
  );
}
export const isExerciseRoute = (route: RouteId): route is ExerciseRoute =>
  Object.prototype.hasOwnProperty.call(DEFAULTS, route);

/** Valida enlaces y borradores antes de usarlos como datos de un ejercicio. */
export function validateExercise(route: RouteId, input: unknown): boolean {
  if (!isExerciseRoute(route) || !object(input)) return false;
  if (route === 'vectores')
    return (
      (input.operation === undefined ||
        tab(input.operation, ['norma', 'punto', 'cruz', 'unitario'])) &&
      tab(input.tab, ['operaciones', 'rectas', 'lab']) &&
      ['u', 'v', 'p0', 'd'].every((k) => vector(input[k]))
    );
  if (route === 'matrices')
    return (
      (input.operation === undefined || tab(input.operation, ['gauss', 'det', 'inv'])) &&
      tab(input.tab, ['operaciones', 'sel', 'li']) &&
      ['matrixGrid', 'selGrid', 'liGrid'].every((k) => grid(input[k]))
    );
  if (route === 'espacios')
    return (
      tab(input.tab, ['combinaciones', 'gram']) &&
      grid(input.generators, 1) &&
      coordinateColumn(input.target, input.generators.length) &&
      typeof input.normalize === 'boolean'
    );
  if (route === 'diagonalizacion')
    return (
      grid(input.grid) &&
      input.grid.length === input.grid[0].length &&
      (input.tab === undefined || tab(input.tab, ['diagonalizacion', 'pagerank'])) &&
      (input.pageRank === undefined || validPageRank(input.pageRank))
    );
  const p = input.labParams;
  return (
    tab(input.tab, ['subespacios', 'lab', 'bases', 'imagen']) &&
    (input.bases === undefined || validBases(input.bases)) &&
    (input.imageMatrix === undefined ||
      (object(input.imageMatrix) &&
        grid(input.imageMatrix.grid, 1) &&
        coordinateColumn(input.imageMatrix.target, input.imageMatrix.grid.length))) &&
    grid(input.tfGrid) &&
    object(p) &&
    typeof p.reflect === 'boolean' &&
    [
      ['angle', -180, 180],
      ['scaleX', 0, 3],
      ['scaleY', 0, 3],
      ['shearX', -2, 2],
      ['shearY', -2, 2],
    ].every(
      ([key, min, max]) =>
        typeof p[key] === 'number' &&
        Number.isFinite(p[key]) &&
        (p[key] as number) >= Number(min) &&
        (p[key] as number) <= Number(max),
    )
  );
}

export function useExercise<R extends ExerciseRoute>(
  route: R,
  props: ModuleProps,
): [Exercises[R], (patch: Partial<Exercises[R]>) => void] {
  const state = (props.initialState ?? DEFAULTS[route]) as Exercises[R];
  return [state, (patch) => props.onStateChange({ ...state, ...patch })];
}

export function readDrafts(): Record<string, unknown> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('linearpy:drafts:v1') ?? '{}');
    if (!object(stored)) return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([route, state]) => validateExercise(route as RouteId, state)),
    );
  } catch {
    return {};
  }
}

const reportVector = (values: string[]) => values.map((value) => value.replace(/\s+/g, ''));
const reportGrid = (values: string[][]) => values.map(reportVector);

/** Guarda los datos visibles y usa los valores iniciales de las demás pestañas. */
export function reportExerciseState(route: ExerciseRoute, states: Exercises) {
  if (route === 'vectores') {
    const { tab, operation, u, v, p0, d } = states.vectores;
    return {
      tab,
      operation,
      u: reportVector(u),
      v: reportVector(v),
      p0: reportVector(p0),
      d: reportVector(d),
    };
  }
  if (route === 'matrices') {
    const state = states.matrices;
    const key = state.tab === 'sel' ? 'selGrid' : state.tab === 'li' ? 'liGrid' : 'matrixGrid';
    return {
      ...DEFAULTS.matrices,
      tab: state.tab,
      operation: state.operation,
      [key]: reportGrid(state[key]),
    };
  }
  if (route === 'transformaciones') {
    const state = states.transformaciones;
    const defaults = { ...DEFAULTS.transformaciones, tab: state.tab };
    switch (state.tab) {
      case 'lab': {
        const { angle, scaleX, scaleY, shearX, shearY, reflect } = state.labParams;
        return { ...defaults, labParams: { angle, scaleX, scaleY, shearX, shearY, reflect } };
      }
      case 'bases': {
        const { from, to, coordinates, transform } = state.bases ?? DEFAULT_BASES;
        return {
          ...defaults,
          bases: {
            from: reportGrid(from),
            to: reportGrid(to),
            coordinates: reportGrid(coordinates),
            transform: reportGrid(transform),
          },
        };
      }
      case 'imagen': {
        const { grid, target } = state.imageMatrix ?? DEFAULT_MATRIX_IMAGE;
        return { ...defaults, imageMatrix: { grid: reportGrid(grid), target: reportGrid(target) } };
      }
      case 'subespacios':
        return { ...defaults, tfGrid: reportGrid(state.tfGrid) };
    }
  }
  if (route === 'espacios') {
    const { tab, generators, target, normalize } = states.espacios;
    return {
      tab,
      generators: reportGrid(generators),
      target: tab === 'gram' ? generators.map(() => ['0']) : reportGrid(target),
      normalize,
    };
  }
  const { grid, tab, pageRank } = states.diagonalizacion;
  if (tab === 'pagerank') {
    const { links, iterations } = pageRank ?? DEFAULT_RANK;
    return { ...DEFAULTS.diagonalizacion, tab, pageRank: { links, iterations } };
  }
  return { grid: reportGrid(grid), tab };
}

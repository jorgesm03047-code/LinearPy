import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { DEFAULTS, DEFAULT_BASES, DEFAULT_RANK, validateExercise } from '../src/core/exercise';
import { alignStepMath } from '../src/core/latex';
import { multiply, parseGrid, type Matrix } from '../src/core/matrix';
import { q, Rational } from '../src/core/rational';
import { buildHash, parseHash } from '../src/core/share';
import { analyzeSpan, changeBasis, gramSchmidt, rankPages } from '../src/core/study';
import { solutionSetLatex, solveSystem, systemEquationsLatex } from '../src/core/systems';

const matrix = (data: number[][]): Matrix => data.map((row) => row.map((entry) => q(entry)));
const grid = (data: string[][]) => parseGrid(data).matrix!;

describe('conjuntos solución', () => {
  it('distingue las soluciones única, paramétrica, vacía y todo el espacio real', () => {
    expect(
      solutionSetLatex(
        solveSystem(
          matrix([
            [1, 0, 2],
            [0, 1, -1],
          ]),
        ),
      ),
    ).toBe('S = \\left\\{(2,\\,-1)\\right\\}');
    const parametric = solveSystem(
      matrix([
        [1, 1, 2],
        [0, 0, 0],
      ]),
    );
    expect(parametric.parameters).toEqual(['t']);
    expect(solutionSetLatex(parametric)).toContain('t \\in \\mathbb{R}');
    expect(
      solutionSetLatex(
        solveSystem(
          matrix([
            [0, 0, 1],
            [0, 0, 0],
          ]),
        ),
      ),
    ).toBe('S = \\varnothing');
    expect(
      solutionSetLatex(
        solveSystem(
          matrix([
            [0, 0, 0],
            [0, 0, 0],
          ]),
        ),
      ),
    ).toBe('S = \\mathbb{R}^{2}');
    const multiple = solveSystem(
      matrix([
        [1, 1, 1, 2],
        [0, 0, 0, 0],
      ]),
    );
    expect(multiple.parameters).toEqual(['t_{1}', 't_{2}']);
    expect(solutionSetLatex(multiple)).toContain('t_{1},\\,t_{2} \\in \\mathbb{R}');
    expect(() => katex.renderToString(systemEquationsLatex(multiple))).not.toThrow();
  });

  it('agrupa los signos igual y conserva matrices y otras expresiones', () => {
    const matrixMath = '\\begin{pmatrix}1 \\end{pmatrix}';
    const blocks = alignStepMath(['x = 2', 'y = t', matrixMath, 't \\in \\mathbb{R}']);
    expect(blocks).toEqual([
      '\\begin{aligned}x &= 2 \\\\ y &= t\\end{aligned}',
      matrixMath,
      't \\in \\mathbb{R}',
    ]);
    expect(() => katex.renderToString(blocks[0])).not.toThrow();
  });
});

describe('nuevos ejercicios', () => {
  it('abre enlaces de imagen anteriores y valida el nuevo vector de salida', () => {
    const legacy = {
      ...DEFAULTS.transformaciones,
      tab: 'imagen',
      image: { angle: 35, scale: 0.85 },
    };
    expect(parseHash(buildHash('transformaciones', legacy)).invalid).toBe(false);
    const imageMatrix = { grid: [['1'], ['2'], ['0']], target: [['3'], ['6'], ['0']] };
    const exercise = { ...legacy, imageMatrix };
    expect(parseHash(buildHash('transformaciones', exercise)).data).toEqual(exercise);
    expect(
      validateExercise('transformaciones', {
        ...exercise,
        imageMatrix: { ...imageMatrix, target: [['3'], ['6']] },
      }),
    ).toBe(false);
  });

  it('elige columnas de la matriz original y detecta objetivos dentro y fuera', () => {
    const generators = matrix([
      [1, 0, 2],
      [0, 1, 3],
      [1, 1, 5],
    ]);
    const inside = analyzeSpan(generators, matrix([[3], [4], [7]]));
    expect(inside.basis).toEqual([
      [q(1), q(0), q(1)],
      [q(0), q(1), q(1)],
    ]);
    expect(inside.system.kind).toBe('infinitas');
    expect(analyzeSpan(generators, matrix([[3], [4], [8]])).system.kind).toBe('incompatible');
  });

  it('descarta vectores dependientes y construye una base ortogonal exacta', () => {
    const matrixOfVectors = matrix([
      [1, 1, 2],
      [1, 0, 1],
      [0, 1, 1],
    ]);
    const result = gramSchmidt(matrixOfVectors, true);
    expect(result.dimension).toBe(2);
    const [u, v] = result.basis;
    expect(multiply([u.flat()], v)[0][0]).toEqual(Rational.ZERO);
    expect(result.displayedBasis[0]).toContain('\\sqrt{2}');
    expect(gramSchmidt(matrix([[0], [0]]), true).dimension).toBe(0);
    result.steps
      .flatMap((step) => step.math ?? [])
      .forEach((math) => {
        expect(() => katex.renderToString(math)).not.toThrow();
      });
  });

  it('conserva el vector y la acción de la transformación al cambiar de base', () => {
    const from = grid(DEFAULT_BASES.from);
    const to = grid(DEFAULT_BASES.to);
    const original = grid(DEFAULT_BASES.coordinates);
    const transformation = grid(DEFAULT_BASES.transform);
    const result = changeBasis(from, to, original, transformation);
    expect(result.invalid).toBeNull();
    if (result.invalid !== null) throw new Error('Las bases de ejemplo son invertibles.');
    expect(result.toCoordinates).toEqual(matrix([[2], [1]]));
    expect(multiply(to, result.toCoordinates)).toEqual(multiply(from, original));
    expect(multiply(to, multiply(result.transformed, result.toCoordinates))).toEqual(
      multiply(from, multiply(transformation, original)),
    );
    expect(
      changeBasis(
        from,
        matrix([
          [1, 1],
          [1, 1],
        ]),
        original,
        transformation,
      ).invalid,
    ).toBe('B');
  });

  it('conserva la probabilidad de PageRank y reparte páginas sin enlaces', () => {
    const result = rankPages(DEFAULT_RANK.links, 5);
    expect(result.scores.reduce((sum, v) => sum.add(v), Rational.ZERO)).toEqual(Rational.ONE);
    const sinks = DEFAULT_RANK.links.map((row) => row.map(() => false));
    expect(rankPages(sinks, 20).scores).toEqual([q(1, 4), q(1, 4), q(1, 4), q(1, 4)]);
    expect(rankPages(DEFAULT_RANK.links, 0).scores).toEqual([q(1, 4), q(1, 4), q(1, 4), q(1, 4)]);
  });

  it('mantiene enlaces previos y valida dimensiones y estados nuevos', () => {
    expect(parseHash(buildHash('diagonalizacion', DEFAULTS.diagonalizacion)).invalid).toBe(false);
    expect(parseHash(buildHash('transformaciones', DEFAULTS.transformaciones)).invalid).toBe(false);
    expect(parseHash(buildHash('espacios', DEFAULTS.espacios)).data).toEqual(DEFAULTS.espacios);
    expect(parseHash('#/matrices?modo=sistemas').openSystems).toBe(true);
    expect(validateExercise('espacios', { ...DEFAULTS.espacios, target: [['1'], ['2']] })).toBe(
      false,
    );
    expect(
      validateExercise('transformaciones', {
        ...DEFAULTS.transformaciones,
        bases: { ...DEFAULT_BASES, to: [['1', '0']] },
      }),
    ).toBe(false);
    expect(
      validateExercise('diagonalizacion', {
        ...DEFAULTS.diagonalizacion,
        pageRank: { ...DEFAULT_RANK, iterations: 21 },
      }),
    ).toBe(false);
  });
});

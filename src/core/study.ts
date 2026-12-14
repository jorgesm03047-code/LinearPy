import {
  column,
  hconcat,
  inverse,
  multiply,
  ratLatex,
  scale,
  subtract,
  vectorLatex,
  type Matrix,
} from './matrix';
import { Rational, q } from './rational';
import { Surd } from './surd';
import { solveSystem } from './systems';
import type { Step } from './types';

export function analyzeSpan(generators: Matrix, target: Matrix) {
  const augmented = hconcat(generators, target);
  const system = solveSystem(augmented);
  const basis = system.reduction.pivots.map((index) => column(generators, index).flat());
  return { augmented, system, basis };
}

function dot(u: Matrix, v: Matrix) {
  return u.reduce((sum, [value], i) => sum.add(value.mul(v[i][0])), Rational.ZERO);
}

export function gramSchmidt(generators: Matrix, normalize: boolean) {
  const basis: Matrix[] = [];
  const steps: Step[] = [];
  const displayedBasis: string[] = [];
  for (let i = 0; i < generators[0].length; i++) {
    const v = column(generators, i);
    const projections = basis.map((u, index) => {
      const factor = dot(v, u).div(dot(u, u));
      return { factor, index, projection: scale(u, factor) };
    });
    const orthogonal = projections.reduce((rest, { projection }) => subtract(rest, projection), v);
    const normSquared = dot(orthogonal, orthogonal);
    steps.push({
      title: `Separa el vector ${i + 1} de las direcciones anteriores`,
      detail: projections.length
        ? 'Resta las proyecciones sobre los vectores ortogonales que ya encontraste.'
        : 'Sin direcciones anteriores, conservamos el primer vector no nulo.',
      math: [
        ...projections.map(
          ({ factor, index, projection }) =>
            `\\operatorname{proj}_{u_{${index + 1}}}(v_{${i + 1}}) = ${factor.toLatex()}\\,u_{${index + 1}} = ${ratLatex(projection)}`,
        ),
        `v_{${i + 1}} - ${projections.length ? projections.map(({ projection }) => ratLatex(projection)).join(' - ') : '0'} = ${ratLatex(orthogonal)}`,
      ],
    });
    if (normSquared.isZero()) {
      steps.push({
        title: `El vector ${i + 1} no agrega una dirección`,
        detail:
          'El resto es cero. Este vector ya pertenece al subespacio generado por los anteriores.',
      });
      continue;
    }
    basis.push(orthogonal);
    if (normalize) {
      const n = Surd.sqrt(normSquared);
      const unit = orthogonal.flat().map((v) => Surd.divide(v, n).toLatex());
      const unitLatex = `\\begin{pmatrix}${unit.join(' \\\\ ')}\\end{pmatrix}`;
      displayedBasis.push(unitLatex);
      steps.push({
        title: `Normaliza el vector ${basis.length}`,
        detail: 'Divide cada componente entre la norma para obtener longitud 1.',
        math: [
          `\\|u_{${basis.length}}\\| = ${n.toLatex()}`,
          `e_{${basis.length}} = \\frac{u_{${basis.length}}}{${n.toLatex()}} = ${unitLatex}`,
        ],
      });
    } else displayedBasis.push(ratLatex(orthogonal));
  }
  return { dimension: basis.length, basis, displayedBasis, steps };
}

export function changeBasis(from: Matrix, to: Matrix, coordinates: Matrix, transform: Matrix) {
  const fromInverse = inverse(from);
  const toInverse = inverse(to);
  if (!fromInverse || !toInverse) return { invalid: fromInverse ? 'B' : toInverse ? 'A' : 'A y B' };
  const transition = multiply(toInverse, from);
  const toFrom = multiply(fromInverse, to);
  const standard = multiply(from, coordinates);
  return {
    invalid: null,
    transition,
    toCoordinates: multiply(transition, coordinates),
    transformed: multiply(multiply(transition, transform), toFrom),
    steps: [
      {
        title: 'Vuelve a las coordenadas estándar',
        math: [`v = A[v]_A = ${vectorLatex(standard.flat())}`],
        detail: 'Las columnas de A son los vectores de la base de origen.',
      },
      {
        title: 'Expresa el mismo vector en la base B',
        math: [
          `P_{B\\leftarrow A} = B^{-1}A = ${ratLatex(transition)}`,
          `[v]_B = B^{-1}v = ${ratLatex(multiply(toInverse, standard))}`,
        ],
        detail: 'Multiplicar por la inversa de B recupera las coordenadas respecto a esa base.',
      },
      {
        title: 'Representa T en la nueva base',
        math: [
          `P_{A\\leftarrow B} = A^{-1}B = ${ratLatex(toFrom)}`,
          `[T]_B = P_{B\\leftarrow A}[T]_AP_{A\\leftarrow B}`,
        ],
        detail: 'Cambia primero de B a A, aplica T en A y devuelve el resultado a B.',
      },
    ] satisfies Step[],
  };
}

export const PAGE_NAMES = ['A', 'B', 'C', 'D'];

export function rankPages(links: boolean[][], iterations: number) {
  const size = links.length;
  const damping = q(17, 20);
  const initial = q(1, size);
  const uniform = initial.mul(Rational.ONE.sub(damping));
  const degrees = links.map((row) => row.filter(Boolean).length);
  const transition = links.map((_, target) =>
    links.map((row, source) => {
      const probability =
        degrees[source] === 0 ? initial : row[target] ? q(1, degrees[source]) : Rational.ZERO;
      return probability.mul(damping).add(uniform);
    }),
  );
  let previous = transition.map(() => [initial]);
  let scores = previous;
  for (let i = 0; i < iterations; i++) {
    previous = scores;
    scores = multiply(transition, previous);
  }
  return { scores: scores.flat(), previous: previous.flat(), transition };
}

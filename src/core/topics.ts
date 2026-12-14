import type { RouteId } from './share';

export const TOPICS = [
  { id: 'vectores', title: 'Vectores', action: 'Calcula el ángulo entre vectores', mark: '↗' },
  { id: 'espacios', title: 'Espacios vectoriales', action: 'Encuentra una base', mark: '⊂' },
  {
    id: 'transformaciones',
    title: 'Transformaciones lineales',
    action: 'Cambia de base o calcula la imagen de una matriz',
    mark: '↔',
  },
  {
    id: 'diagonalizacion',
    title: 'Valores y vectores propios',
    action: 'Encuentra autovalores y espacios propios',
    mark: 'λ',
  },
] as const satisfies { id: RouteId; title: string; action: string; mark: string }[];

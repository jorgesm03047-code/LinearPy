import { createContext } from 'react';

export const ExerciseLink = createContext<(() => string) | null>(null);

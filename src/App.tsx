import React, { lazy, Suspense, useEffect, useState } from 'react';
import { buildHash, parseHash, type RouteId } from './core/share';
import {
  DEFAULTS,
  isExerciseRoute,
  readDrafts,
  reportExerciseState,
  validateExercise,
  type Exercises,
} from './core/exercise';
import { Header } from './components/layout/Header';
import { ExerciseLink } from './components/export/ExerciseLink';
import { Footer } from './components/layout/Footer';
import { ShareModal } from './components/share/ShareModal';
import { InicioModule } from './modules/InicioModule';
const VectoresModule = lazy(() =>
  import('./modules/VectoresModule').then((m) => ({ default: m.VectoresModule })),
);
const EspaciosModule = lazy(() =>
  import('./modules/EspaciosModule').then((m) => ({ default: m.EspaciosModule })),
);
const MatricesModule = lazy(() =>
  import('./modules/MatricesModule').then((m) => ({ default: m.MatricesModule })),
);
const TransformacionesModule = lazy(() =>
  import('./modules/TransformacionesModule').then((m) => ({ default: m.TransformacionesModule })),
);
const DiagonalizacionModule = lazy(() =>
  import('./modules/DiagonalizacionModule').then((m) => ({ default: m.DiagonalizacionModule })),
);
const ReferenciasModule = lazy(() =>
  import('./modules/ReferenciasModule').then((m) => ({ default: m.ReferenciasModule })),
);
export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteId>('inicio');
  const [states, setStates] = useState<Exercises>(() => ({
    ...DEFAULTS,
    ...readDrafts(),
  }));
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  useEffect(() => {
    const handleHash = () => {
      const parsed = parseHash(window.location.hash);
      setRoute(parsed.route);
      if (parsed.invalid)
        setNotice(
          'El enlace no contiene un ejercicio válido. Cargamos tus datos guardados o un ejemplo para empezar.',
        );
      else if (parsed.data && validateExercise(parsed.route, parsed.data)) {
        setStates((prev) => ({ ...prev, [parsed.route]: parsed.data }));
        setNotice('Ejercicio compartido cargado. Puedes editarlo y explorar el procedimiento.');
      } else {
        if (parsed.openSystems) {
          setStates((prev) => ({
            ...prev,
            matrices: { ...prev.matrices, tab: 'sel' },
          }));
        }
        setNotice('');
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem('linearpy:drafts:v1', JSON.stringify(states));
      } catch {
        /* El ejercicio sigue disponible aunque el navegador no permita guardar. */
      }
    }, 350);
    return () => window.clearTimeout(id);
  }, [states]);
  const update = (state: unknown) => {
    if (validateExercise(route, state)) {
      setStates((prev) => ({ ...prev, [route]: state }));
      history.replaceState(null, '', buildHash(route, state));
    }
  };
  const navigate = (next: RouteId, openSystems = false) => {
    window.location.hash = openSystems ? '#/matrices?modo=sistemas' : buildHash(next);
    if (openSystems) {
      setStates((prev) => ({
        ...prev,
        matrices: { ...prev.matrices, tab: 'sel' },
      }));
    }
    setRoute(next);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById('main-content')?.focus());
  };
  const exerciseUrl = (forReport = false) => {
    const data = isExerciseRoute(route)
      ? forReport
        ? reportExerciseState(route, states)
        : states[route]
      : undefined;
    return `${location.origin}${location.pathname}${buildHash(route, data)}`;
  };

  return (
    <div className="app-container">
      <Header
        currentRoute={route}
        onNavigate={navigate}
        onOpenShare={() => setShareUrl(exerciseUrl())}
      />
      <main className="main-content" id="main-content" tabIndex={-1}>
        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar aviso"
              onClick={() => setNotice('')}
            >
              ×
            </button>
          </div>
        )}
        <ExerciseLink.Provider value={() => exerciseUrl(true)}>
          <Suspense
            fallback={
              <div className="loading-state" role="status">
                Preparando tu espacio de trabajo…
              </div>
            }
          >
            {route === 'inicio' && <InicioModule onNavigate={navigate} />}
            {route === 'vectores' && (
              <VectoresModule initialState={states.vectores} onStateChange={update} />
            )}
            {route === 'espacios' && (
              <EspaciosModule initialState={states.espacios} onStateChange={update} />
            )}
            {route === 'matrices' && (
              <MatricesModule initialState={states.matrices} onStateChange={update} />
            )}
            {route === 'transformaciones' && (
              <TransformacionesModule
                initialState={states.transformaciones}
                onStateChange={update}
              />
            )}
            {route === 'diagonalizacion' && (
              <DiagonalizacionModule initialState={states.diagonalizacion} onStateChange={update} />
            )}
            {route === 'referencias' && <ReferenciasModule onNavigate={navigate} />}
          </Suspense>
        </ExerciseLink.Provider>
      </main>
      <Footer />
      <ShareModal isOpen={!!shareUrl} url={shareUrl} onClose={() => setShareUrl('')} />
    </div>
  );
};

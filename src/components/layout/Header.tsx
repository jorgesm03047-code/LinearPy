import React, { useEffect, useRef, useState } from 'react';
import type { RouteId } from '../../core/share';

import { TOPICS } from '../../core/topics';
import { ZoomControl } from './ZoomControl';

const HOME = { id: 'inicio', title: 'Inicio', mark: '⌂' } as const;
const TOOLS = [
  { id: 'matrices', title: 'Matrices y sistemas', mark: '▦' },
  { id: 'referencias', title: 'Biblioteca', mark: '≡' },
] as const;
const ITEMS = [HOME, ...TOPICS, ...TOOLS];

export const Header: React.FC<{
  currentRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  onOpenShare: () => void;
}> = ({ currentRoute, onNavigate, onOpenShare }) => {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 1100px)').matches);
  useEffect(() => {
    const query = matchMedia('(max-width: 1100px)');
    const change = () => {
      setMobile(query.matches);
      if (!query.matches) setOpen(false);
    };
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  const menuRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const el = sidebarRef.current;
    el?.querySelector<HTMLAnchorElement>('a')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuRef.current?.focus();
      }
      if (e.key === 'Tab' && el) {
        const nodes = Array.from(el.querySelectorAll<HTMLElement>('a,button'));
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [open]);
  const navigate = (e: React.MouseEvent<HTMLAnchorElement>, route: RouteId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    onNavigate(route);
  };
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <header className="topbar">
        <div className="topbar-context">
          <button
            className="icon-button mobile-menu"
            type="button"
            ref={menuRef}
            aria-label="Abrir menú"
            aria-expanded={open}
            aria-controls="site-navigation"
            onClick={() => setOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <span className="topbar-product">LinearPy</span>
          <span className="topbar-divider">/</span>
          <span className="topbar-route">{ITEMS.find((i) => i.id === currentRoute)?.title}</span>
        </div>
        <div className="topbar-actions">
          <ZoomControl />
          <button
            type="button"
            className="btn btn-outline share-button"
            onClick={onOpenShare}
            aria-label="Compartir"
          >
            <span className="share-text">Compartir</span>
            <svg
              className="share-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 16V3m-4 4 4-4 4 4M5 12v8h14v-8"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </header>
      {open && (
        <button className="nav-backdrop" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
      )}
      <aside
        id="site-navigation"
        ref={sidebarRef}
        inert={mobile && !open}
        aria-hidden={mobile && !open}
        className={`sidebar${open ? ' is-open' : ''}`}
        role={open ? 'dialog' : undefined}
        aria-modal={open || undefined}
        aria-label="Menú de LinearPy"
      >
        <a href="#/" className="brand" onClick={(e) => navigate(e, 'inicio')}>
          <span className="brand-symbol" aria-hidden="true">
            L<span>·</span>
          </span>
          <span>
            <strong>LinearPy</strong>
            <small>Álgebra en perspectiva</small>
          </span>
        </a>
        <button
          className="icon-button close-navigation"
          aria-label="Cerrar menú"
          type="button"
          onClick={() => setOpen(false)}
        >
          ×
        </button>
        <nav aria-label="Navegación principal">
          {ITEMS.map((item) => (
            <React.Fragment key={item.id}>
              {item.id === TOPICS[0].id && <p className="nav-section-label">Temas</p>}
              {item.id === TOOLS[0].id && <p className="nav-section-label">Herramientas</p>}
              <a
                href={item.id === 'inicio' ? '#/' : `#/${item.id}`}
                onClick={(e) => navigate(e, item.id)}
                className={`nav-item${currentRoute === item.id ? ' active' : ''}`}
                aria-current={currentRoute === item.id ? 'page' : undefined}
              >
                <span className="nav-mark" aria-hidden="true">
                  {item.mark}
                </span>
                <strong>{item.title}</strong>
              </a>
            </React.Fragment>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="institution-logos">
            <img src="/brand/buap-logo-positivo.png" alt="BUAP" width="90" height="38" />
            <img
              src="/brand/fcc-logo.png"
              alt="Facultad de Ciencias de la Computación"
              width="40"
              height="40"
            />
          </div>
          <small>Referencia visual del contexto académico</small>
        </div>
      </aside>
    </>
  );
};

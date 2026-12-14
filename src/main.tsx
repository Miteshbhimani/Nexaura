import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import App from './App';
import './index.css';
import { preloadRoute } from '@/routing/pages';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');
const container: HTMLElement = root;

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

async function start() {
  try {
    // Hydrating a lazy route before its chunk exists would briefly replace the
    // prerendered HTML with a loading fallback, so load it first.
    await preloadRoute(window.location.pathname);
  } catch {
    // Fall through to the router's own accessible loading state.
  }

  if (container.hasChildNodes()) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
}

void start();

import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { preloadRoute } from '@/routing/pages';

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

function stubBrowserApis() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
  window.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver =
    IntersectionObserverStub as unknown as typeof IntersectionObserver;
  window.scrollTo = () => {};
}

describe('hydration', () => {
  beforeEach(() => {
    stubBrowserApis();
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it.each(['/', '/products', '/products/hdpe-pipe', '/contact'])(
    'hydrates %s without a mismatch',
    async (route) => {
      window.history.replaceState({}, '', route);
      await preloadRoute(route);
      const container = document.createElement('div');
      document.body.append(container);

      const errors: string[] = [];
      const spy = vi.spyOn(console, 'error').mockImplementation((...args) => {
        errors.push(
          args
            .map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg) ?? String(arg)))
            .join(' '),
        );
      });

      try {
        const html = renderToString(<App />);
        container.innerHTML = html;
        await act(async () => {
          hydrateRoot(container, <App />);
        });
      } finally {
        spy.mockRestore();
      }

      const hydrationErrors = errors.filter((message) =>
        /hydrat|did not match|server rendered HTML|server HTML|client rendering|suspense/i.test(message),
      );
      expect(hydrationErrors).toEqual([]);
      // A failed hydration regenerates the tree and drops the prerendered shell.
      expect(container.querySelector('footer')).not.toBeNull();
      expect(container.querySelector('main#main-content')).not.toBeNull();
      container.remove();
    },
  );
});

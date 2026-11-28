import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetData } from 'react-helmet-async';
import App from '@/App';

export function renderApp({ path }) {
  const helmetData = new HelmetData({});
  let renderError = null;
  let markReady;
  let markFailed;
  // Resolves once every lazy route and Suspense boundary has rendered, so the
  // prerendered HTML holds the finished page instead of a loading fallback.
  const ready = new Promise((resolve, reject) => {
    markReady = resolve;
    markFailed = reject;
  });

  const stream = renderToPipeableStream(
    <StaticRouter location={path}>
      <App helmetContext={helmetData.context} />
    </StaticRouter>,
    {
      onAllReady() {
        markReady();
      },
      onShellError(err) {
        markFailed(err);
      },
      onError(err) {
        renderError = err;
        console.error(`[prerender] error on ${path}:`, err.message);
      },
    }
  );

  return { stream, ready, helmetData, getRenderError: () => renderError };
}

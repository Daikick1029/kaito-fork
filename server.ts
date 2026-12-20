import express from 'express';
import http from 'http';
import path from 'path';
import { createApiApp } from './api-app.js';
import { createApp as mountGmusicApp } from './gmusic-server.js';
import { registerAbemaRoutes } from './abema-server.js';

async function startServer() {
  const app = createApiApp();
  const server = http.createServer(app);
  const PORT = Number(process.env.PORT || 3000);

  // Mount the full original kaito-abema (na8526130-cell/ABEMA) backend under /api/abema/*
  try {
    registerAbemaRoutes(app);
  } catch (err) {
    console.error('[Server] Failed to mount kaito-abema backend:', err);
  }

  // Mount the full original kaito-music (na8526130-cell/g) backend & WebSocket server
  try {
    await mountGmusicApp({
      existingApp: app,
      server,
      attachWs: true,
      skipStatic: true,
      skipHealth: true,
    });
  } catch (err) {
    console.error('[Server] Failed to mount kaito-music backend:', err);
  }

  // Serve kaito-music static assets explicitly from public/assets
  app.use('/assets', express.static(path.resolve(process.cwd(), 'public', 'assets')));

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

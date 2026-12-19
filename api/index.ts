import { createApiApp } from '../api-app.js';
import { createApp as mountGmusicApp } from '../gmusic-server.js';

const app = createApiApp();
let initPromise: Promise<void> | null = null;

function ensureGmusicMounted() {
  if (!initPromise) {
    initPromise = mountGmusicApp({
      existingApp: app,
      attachWs: false,
      skipStatic: true,
      skipHealth: true,
    })
      .then(() => undefined)
      .catch((err) => {
        console.error('[Vercel] Failed to mount kaito-music routes:', err);
      });
  }
  return initPromise;
}

export default async function handler(req: any, res: any) {
  await ensureGmusicMounted();
  return app(req, res);
}

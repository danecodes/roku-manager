import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { DeviceManager } from './device-manager.js';
import { registerDeviceRoutes } from './routes/devices.js';
import { registerScreenshotRoutes } from './routes/screenshots.js';
import { registerCommandRoutes } from './routes/commands.js';
import { registerWebSocket } from './ws/handler.js';

export interface AppOptions {
  port?: number;
  webDir?: string;
}

export async function createApp(options: AppOptions = {}) {
  const app = Fastify({ logger: true });
  const manager = new DeviceManager();

  await app.register(cors, { origin: true });
  await app.register(websocket);

  // Serve built web frontend in production
  if (options.webDir) {
    const fastifyStatic = await import('@fastify/static');
    await app.register(fastifyStatic.default, {
      root: options.webDir,
      prefix: '/',
      wildcard: false,
    });

    // SPA fallback — serve index.html for non-API routes
    app.setNotFoundHandler((req, reply) => {
      if (req.url.startsWith('/api/') || req.url.startsWith('/ws')) {
        return reply.status(404).send({ error: 'Not found' });
      }
      return reply.sendFile('index.html');
    });
  }

  registerDeviceRoutes(app, manager);
  registerScreenshotRoutes(app, manager);
  registerCommandRoutes(app, manager);
  registerWebSocket(app, manager);

  // Start polling after server is ready
  app.addHook('onReady', async () => {
    manager.start();
    // Auto-discover on startup
    manager.discover().catch(() => {});
  });

  app.addHook('onClose', async () => {
    manager.stop();
  });

  return { app, manager };
}

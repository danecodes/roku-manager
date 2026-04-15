import type { FastifyInstance } from 'fastify';
import type { WebSocket } from '@fastify/websocket';
import type { WsClientEvent } from '@roku-manager/shared';
import type { DeviceManager } from '../device-manager.js';

export function registerWebSocket(app: FastifyInstance, manager: DeviceManager): void {
  const clients = new Set<WebSocket>();

  // Broadcast to all connected clients
  const broadcast = (message: unknown): void => {
    const json = JSON.stringify(message);
    for (const client of clients) {
      if (client.readyState === 1) { // WebSocket.OPEN
        client.send(json);
      }
    }
  };

  // Forward device manager events to all WebSocket clients
  manager.onEvent((event) => {
    broadcast(event);
  });

  app.get('/ws', { websocket: true }, (socket) => {
    clients.add(socket);

    // Send full device snapshot on connect
    socket.send(JSON.stringify({
      type: 'devices:snapshot',
      data: manager.getAll(),
    }));

    socket.on('message', async (raw: Buffer | ArrayBuffer | Buffer[]) => {
      try {
        const event = JSON.parse(raw.toString()) as WsClientEvent;
        if (event.type === 'keypress') {
          const client = manager.getClient(event.ip);
          if (client) await client.keypress(event.key);
        }
      } catch {
        // Ignore malformed messages
      }
    });

    socket.on('close', () => {
      clients.delete(socket);
    });
  });
}

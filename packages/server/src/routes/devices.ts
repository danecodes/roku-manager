import type { FastifyInstance } from 'fastify';
import type { AddDeviceRequest } from '@roku-manager/shared';
import type { DeviceManager } from '../device-manager.js';

export function registerDeviceRoutes(app: FastifyInstance, manager: DeviceManager): void {
  app.get('/api/devices', async () => {
    return { data: manager.getAll() };
  });

  app.get<{ Params: { ip: string } }>('/api/devices/:ip', async (req, reply) => {
    const device = manager.get(req.params.ip);
    if (!device) return reply.status(404).send({ error: 'Device not found' });
    return { data: device };
  });

  app.post<{ Body: AddDeviceRequest }>('/api/devices', async (req) => {
    const { ip, password } = req.body;
    const device = await manager.addDevice(ip, password);
    return { data: device };
  });

  app.delete<{ Params: { ip: string } }>('/api/devices/:ip', async (req, reply) => {
    const removed = manager.removeDevice(req.params.ip);
    if (!removed) return reply.status(404).send({ error: 'Device not found' });
    return { data: { ok: true } };
  });

  app.post('/api/discover', async () => {
    const added = await manager.discover();
    return { data: added };
  });
}

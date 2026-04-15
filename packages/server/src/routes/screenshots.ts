import type { FastifyInstance } from 'fastify';
import type { DeviceManager } from '../device-manager.js';

function detectImageType(buf: Buffer): string {
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return 'image/jpeg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'image/png';
  return 'application/octet-stream';
}

export function registerScreenshotRoutes(app: FastifyInstance, manager: DeviceManager): void {
  app.get<{ Params: { ip: string } }>('/api/devices/:ip/screenshot', async (req, reply) => {
    const result = await manager.captureScreenshot(req.params.ip);
    if ('error' in result) {
      return reply.status(500).send({ error: result.error });
    }
    return reply.type(detectImageType(result.data)).send(result.data);
  });

  app.post<{ Params: { ip: string } }>('/api/devices/:ip/screenshot', async (req, reply) => {
    const client = manager.getClient(req.params.ip);
    if (!client) return reply.status(404).send({ error: 'Device not found' });

    try {
      const data = await client.takeScreenshot();
      return reply.type(detectImageType(data)).send(data);
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : 'Screenshot failed' });
    }
  });

  // Proxy channel icon from device ECP: GET /query/icon/{channelId}
  app.get<{ Params: { ip: string; channelId: string } }>('/api/devices/:ip/icon/:channelId', async (req, reply) => {
    const device = manager.get(req.params.ip);
    if (!device) return reply.status(404).send({ error: 'Device not found' });

    try {
      const port = device.port || 8060;
      const res = await fetch(`http://${req.params.ip}:${port}/query/icon/${req.params.channelId}`);
      if (!res.ok) throw new Error(`ECP returned ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      return reply.type(detectImageType(buf)).send(buf);
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : 'Icon fetch failed' });
    }
  });
}

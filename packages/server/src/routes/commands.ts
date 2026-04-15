import type { FastifyInstance } from 'fastify';
import type { KeypressRequest, TypeTextRequest, LaunchRequest, DeepLinkRequest } from '@roku-manager/shared';
import type { DeviceManager } from '../device-manager.js';

async function ecpPost(ip: string, path: string): Promise<void> {
  const res = await fetch(`http://${ip}:8060${path}`, { method: 'POST' });
  if (!res.ok) throw new Error(`ECP POST ${path} failed: ${res.status} ${res.statusText}`);
}

function delay(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

export function registerCommandRoutes(app: FastifyInstance, manager: DeviceManager): void {
  app.post<{ Params: { ip: string }; Body: KeypressRequest }>('/api/devices/:ip/keypress', async (req, reply) => {
    const { ip } = req.params;
    const key = req.body?.key;
    if (!key) return reply.status(400).send({ error: `Missing key in body` });
    try {
      await ecpPost(ip, `/keypress/${key}`);
      return { data: { ok: true } };
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  app.post<{ Params: { ip: string }; Body: TypeTextRequest }>('/api/devices/:ip/type', async (req, reply) => {
    const { ip } = req.params;
    const text = req.body?.text;
    if (!text) return reply.status(400).send({ error: 'Missing text in body' });
    try {
      for (const char of text) {
        await ecpPost(ip, `/keypress/Lit_${encodeURIComponent(char)}`);
      }
      return { data: { ok: true } };
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  app.post<{ Params: { ip: string }; Body: LaunchRequest }>('/api/devices/:ip/launch', async (req, reply) => {
    const { ip } = req.params;
    const { channelId, params } = req.body ?? {};
    if (!channelId) return reply.status(400).send({ error: 'Missing channelId' });
    try {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      await ecpPost(ip, `/launch/${channelId}${qs}`);
      return { data: { ok: true } };
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  app.post<{ Params: { ip: string }; Body: DeepLinkRequest }>('/api/devices/:ip/deeplink', async (req, reply) => {
    const { ip } = req.params;
    const { channelId, contentId, mediaType } = req.body ?? {};
    if (!channelId || !contentId) return reply.status(400).send({ error: 'Missing channelId or contentId' });
    try {
      const params = new URLSearchParams({ contentId, ...(mediaType ? { mediaType } : {}) });
      await ecpPost(ip, `/launch/${channelId}?${params}`);
      return { data: { ok: true } };
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  app.post<{ Params: { ip: string } }>('/api/devices/:ip/reboot', async (req, reply) => {
    const { ip } = req.params;
    try {
      for (let i = 0; i < 3; i++) {
        await ecpPost(ip, '/keypress/Home');
        await delay(300);
      }
      await ecpPost(ip, '/keypress/PowerOff');
      await delay(2000);
      await ecpPost(ip, '/keypress/PowerOn');
      return { data: { ok: true } };
    } catch (err) {
      return reply.status(500).send({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  app.get<{ Params: { ip: string } }>('/api/devices/:ip/apps', async (req, reply) => {
    const client = manager.getClient(req.params.ip);
    if (!client) return reply.status(404).send({ error: 'Device not found' });
    const apps = await client.queryInstalledApps();
    return { data: apps };
  });

  app.get<{ Params: { ip: string } }>('/api/devices/:ip/player', async (req, reply) => {
    const client = manager.getClient(req.params.ip);
    if (!client) return reply.status(404).send({ error: 'Device not found' });
    const player = await client.queryMediaPlayer();
    return { data: player };
  });
}

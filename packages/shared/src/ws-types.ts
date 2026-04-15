import type { DeviceRecord } from './types.js';

// Server → Client events
export type WsServerEvent =
  | { type: 'devices:snapshot'; data: DeviceRecord[] }
  | { type: 'device:updated'; data: DeviceRecord }
  | { type: 'device:added'; data: DeviceRecord }
  | { type: 'device:removed'; data: { ip: string } }
  | { type: 'device:screenshot'; data: { ip: string; ts: number } }
  | { type: 'discovery:started' }
  | { type: 'discovery:complete'; data: { found: number } };

// Client → Server events
export type WsClientEvent =
  | { type: 'keypress'; ip: string; key: string }
  | { type: 'subscribe'; ips: string[] };

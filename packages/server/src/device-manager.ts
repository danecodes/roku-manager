import { EcpClient } from '@danecodes/roku-ecp';
import type { DeviceRecord, DeviceStatus, DeviceInfo, ActiveApp } from '@roku-manager/shared';
import {
  STATUS_POLL_INTERVAL,
  SCREENSHOT_POLL_INTERVAL,
  SCREENSHOT_CACHE_TTL,
  DISCOVERY_TIMEOUT,
  ECP_TIMEOUT,
  MAX_CONCURRENT_SCREENSHOTS,
  OFFLINE_THRESHOLD,
  POLL_BATCH_SIZE,
} from '@roku-manager/shared';

interface ManagedDevice {
  ip: string;
  port: number;
  client: EcpClient;
  status: DeviceStatus;
  info: DeviceInfo | null;
  activeApp: ActiveApp | null;
  lastSeen: number | null;
  screenshot: { data: Buffer; ts: number } | null;
  failureCount: number;
  error: string | null;
  password: string;
}

export type DeviceEventType = 'device:updated' | 'device:added' | 'device:removed' | 'device:screenshot' | 'discovery:started' | 'discovery:complete';

export interface DeviceEvent {
  type: DeviceEventType;
  data: unknown;
}

type EventHandler = (event: DeviceEvent) => void;

export class DeviceManager {
  private devices = new Map<string, ManagedDevice>();
  private statusTimer: ReturnType<typeof setInterval> | null = null;
  private screenshotTimer: ReturnType<typeof setInterval> | null = null;
  private handlers: EventHandler[] = [];

  onEvent(handler: EventHandler): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter(h => h !== handler);
    };
  }

  private emit(event: DeviceEvent): void {
    for (const handler of this.handlers) {
      handler(event);
    }
  }

  start(): void {
    this.statusTimer = setInterval(() => this.pollStatus(), STATUS_POLL_INTERVAL);
    this.screenshotTimer = setInterval(() => this.pollScreenshots(), SCREENSHOT_POLL_INTERVAL);
  }

  stop(): void {
    if (this.statusTimer) clearInterval(this.statusTimer);
    if (this.screenshotTimer) clearInterval(this.screenshotTimer);
  }

  getAll(): DeviceRecord[] {
    return [...this.devices.values()].map(d => this.toRecord(d));
  }

  get(ip: string): DeviceRecord | undefined {
    const d = this.devices.get(ip);
    return d ? this.toRecord(d) : undefined;
  }

  getScreenshot(ip: string): Buffer | null {
    return this.devices.get(ip)?.screenshot?.data ?? null;
  }

  async addDevice(ip: string, password = 'rokudev'): Promise<DeviceRecord> {
    if (this.devices.has(ip)) {
      return this.toRecord(this.devices.get(ip)!);
    }

    const client = new EcpClient(ip, { timeout: ECP_TIMEOUT, devPassword: password });
    const device: ManagedDevice = {
      ip,
      port: 8060,
      client,
      status: 'unknown',
      info: null,
      activeApp: null,
      lastSeen: null,
      screenshot: null,
      failureCount: 0,
      error: null,
      password,
    };

    this.devices.set(ip, device);
    await this.pollSingleDevice(device);

    const record = this.toRecord(device);
    this.emit({ type: 'device:added', data: record });
    return record;
  }

  removeDevice(ip: string): boolean {
    const removed = this.devices.delete(ip);
    if (removed) {
      this.emit({ type: 'device:removed', data: { ip } });
    }
    return removed;
  }

  async discover(): Promise<DeviceRecord[]> {
    this.emit({ type: 'discovery:started', data: {} });

    const clients = await EcpClient.discoverAll({ timeout: DISCOVERY_TIMEOUT });
    const added: DeviceRecord[] = [];

    for (const client of clients) {
      const ip = client.deviceIp;
      if (!this.devices.has(ip)) {
        const record = await this.addDevice(ip);
        added.push(record);
      }
    }

    this.emit({ type: 'discovery:complete', data: { found: added.length } });
    return added;
  }

  getClient(ip: string): EcpClient | undefined {
    return this.devices.get(ip)?.client;
  }

  private async pollStatus(): Promise<void> {
    const devices = [...this.devices.values()];
    for (let i = 0; i < devices.length; i += POLL_BATCH_SIZE) {
      const batch = devices.slice(i, i + POLL_BATCH_SIZE);
      await Promise.allSettled(batch.map(d => this.pollSingleDevice(d)));
    }
  }

  private async pollSingleDevice(device: ManagedDevice): Promise<void> {
    const prevStatus = device.status;
    try {
      const [info, activeApp] = await Promise.all([
        device.client.queryDeviceInfo(),
        device.client.queryActiveApp(),
      ]);
      device.info = info as DeviceInfo;
      device.activeApp = activeApp;
      device.status = 'online';
      device.lastSeen = Date.now();
      device.failureCount = 0;
      device.error = null;
    } catch (err) {
      device.failureCount++;
      device.error = err instanceof Error ? err.message : String(err);
      if (device.failureCount >= OFFLINE_THRESHOLD) {
        device.status = 'offline';
      }
    }

    if (device.status !== prevStatus || device.status === 'online') {
      this.emit({ type: 'device:updated', data: this.toRecord(device) });
    }
  }

  private async pollScreenshots(): Promise<void> {
    const online = [...this.devices.values()].filter(d => d.status === 'online');
    let active = 0;
    const queue = [...online];

    const processNext = async (): Promise<void> => {
      const device = queue.shift();
      if (!device) return;
      active++;
      try {
        await this.captureScreenshot(device);
      } finally {
        active--;
        if (queue.length > 0) await processNext();
      }
    };

    const initial = Math.min(MAX_CONCURRENT_SCREENSHOTS, queue.length);
    await Promise.allSettled(Array.from({ length: initial }, () => processNext()));
  }

  async captureScreenshot(deviceOrIp: ManagedDevice | string): Promise<{ data: Buffer } | { error: string }> {
    const device = typeof deviceOrIp === 'string' ? this.devices.get(deviceOrIp) : deviceOrIp;
    if (!device) return { error: 'Device not found' };

    // Return cached if fresh
    if (device.screenshot && Date.now() - device.screenshot.ts < SCREENSHOT_CACHE_TTL) {
      return { data: device.screenshot.data };
    }

    try {
      const data = await device.client.takeScreenshot();
      device.screenshot = { data, ts: Date.now() };
      this.emit({ type: 'device:screenshot', data: { ip: device.ip, ts: device.screenshot.ts } });
      return { data };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[screenshot] ${device.ip}: ${message}`);
      if (device.screenshot) return { data: device.screenshot.data };
      return { error: message };
    }
  }

  private toRecord(d: ManagedDevice): DeviceRecord {
    return {
      ip: d.ip,
      port: d.port,
      status: d.status,
      info: d.info,
      activeApp: d.activeApp,
      lastSeen: d.lastSeen,
      screenshotUrl: d.screenshot ? `/api/devices/${encodeURIComponent(d.ip)}/screenshot` : null,
      error: d.error,
    };
  }
}

import type { DeviceRecord, InstalledApp, ApiResponse } from '@roku-manager/shared';

export class ApiClient {
  constructor(private baseUrl: string) {}

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
    const json = await res.json() as ApiResponse<T> | { error: string };
    if (!res.ok) throw new Error('error' in json ? json.error : `HTTP ${res.status}`);
    return (json as ApiResponse<T>).data;
  }

  async listDevices(): Promise<DeviceRecord[]> {
    return this.request('/api/devices');
  }

  async getDevice(ip: string): Promise<DeviceRecord> {
    return this.request(`/api/devices/${encodeURIComponent(ip)}`);
  }

  async addDevice(ip: string, password?: string): Promise<DeviceRecord> {
    return this.request('/api/devices', {
      method: 'POST',
      body: JSON.stringify({ ip, password }),
    });
  }

  async discover(): Promise<DeviceRecord[]> {
    return this.request('/api/discover', { method: 'POST' });
  }

  async getScreenshot(ip: string): Promise<Buffer> {
    const res = await fetch(`${this.baseUrl}/api/devices/${encodeURIComponent(ip)}/screenshot`);
    if (!res.ok) throw new Error(`Screenshot failed: ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }

  async keypress(ip: string, key: string): Promise<void> {
    await this.request(`/api/devices/${encodeURIComponent(ip)}/keypress`, {
      method: 'POST',
      body: JSON.stringify({ key }),
    });
  }

  async launch(ip: string, channelId: string, params?: Record<string, string>): Promise<void> {
    await this.request(`/api/devices/${encodeURIComponent(ip)}/launch`, {
      method: 'POST',
      body: JSON.stringify({ channelId, params }),
    });
  }

  async typeText(ip: string, text: string): Promise<void> {
    await this.request(`/api/devices/${encodeURIComponent(ip)}/type`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }

  async reboot(ip: string): Promise<void> {
    await this.request(`/api/devices/${encodeURIComponent(ip)}/reboot`, {
      method: 'POST',
    });
  }

  async getApps(ip: string): Promise<InstalledApp[]> {
    return this.request(`/api/devices/${encodeURIComponent(ip)}/apps`);
  }
}

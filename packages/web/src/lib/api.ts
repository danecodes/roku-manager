import type { DeviceRecord, InstalledApp } from '@roku-manager/shared';

const BASE = '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
  return json.data;
}

export const api = {
  listDevices: () => request<DeviceRecord[]>('/api/devices'),
  getDevice: (ip: string) => request<DeviceRecord>(`/api/devices/${encodeURIComponent(ip)}`),
  addDevice: (ip: string) => request<DeviceRecord>('/api/devices', { method: 'POST', body: JSON.stringify({ ip }) }),
  discover: () => request<DeviceRecord[]>('/api/discover', { method: 'POST' }),
  keypress: (ip: string, key: string) => request(`/api/devices/${encodeURIComponent(ip)}/keypress`, { method: 'POST', body: JSON.stringify({ key }) }),
  launch: (ip: string, channelId: string) => request(`/api/devices/${encodeURIComponent(ip)}/launch`, { method: 'POST', body: JSON.stringify({ channelId }) }),
  reboot: (ip: string) => request(`/api/devices/${encodeURIComponent(ip)}/reboot`, { method: 'POST' }),
  typeText: (ip: string, text: string) => request(`/api/devices/${encodeURIComponent(ip)}/type`, { method: 'POST', body: JSON.stringify({ text }) }),
  getApps: (ip: string) => request<InstalledApp[]>(`/api/devices/${encodeURIComponent(ip)}/apps`),
  screenshotUrl: (ip: string) => `/api/devices/${encodeURIComponent(ip)}/screenshot`,
  iconUrl: (ip: string, channelId: string) => `/api/devices/${encodeURIComponent(ip)}/icon/${encodeURIComponent(channelId)}`,
};

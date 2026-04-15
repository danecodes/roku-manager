export type DeviceStatus = 'online' | 'offline' | 'unknown';

export interface DeviceRecord {
  ip: string;
  port: number;
  status: DeviceStatus;
  info: DeviceInfo | null;
  activeApp: ActiveApp | null;
  lastSeen: number | null;
  screenshotUrl: string | null;
  error: string | null;
}

export interface DeviceInfo {
  modelName: string;
  modelNumber: string;
  softwareVersion: string;
  softwareBuild: string;
  serialNumber: string;
  deviceId: string;
  friendlyName: string;
  networkType: string;
  networkName: string;
  isTv: boolean;
  uiResolution: string;
  [key: string]: string | boolean;
}

export interface ActiveApp {
  id: string;
  type: string;
  version: string;
  name: string;
}

export interface InstalledApp {
  id: string;
  type: string;
  version: string;
  name: string;
}

// REST API types
export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  error: string;
}

export interface AddDeviceRequest {
  ip: string;
  password?: string;
}

export interface KeypressRequest {
  key: string;
}

export interface TypeTextRequest {
  text: string;
}

export interface LaunchRequest {
  channelId: string;
  params?: Record<string, string>;
}

export interface DeepLinkRequest {
  channelId: string;
  contentId: string;
  mediaType?: string;
}

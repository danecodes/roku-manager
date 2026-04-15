import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import type { DeviceRecord, WsServerEvent } from '@roku-manager/shared';

interface DevicesContextValue {
  devices: DeviceRecord[];
  getDevice: (ip: string) => DeviceRecord | undefined;
  connected: boolean;
}

const DevicesContext = createContext<DevicesContextValue>({
  devices: [],
  getDevice: () => undefined,
  connected: false,
});

export function useDevices() {
  return useContext(DevicesContext);
}

export function DevicesProvider({ children }: { children: ReactNode }) {
  const [deviceMap, setDeviceMap] = useState<Map<string, DeviceRecord>>(new Map());
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();
  const retryDelay = useRef(1000);

  const connect = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      retryDelay.current = 1000;
    };

    ws.onmessage = (e) => {
      const event = JSON.parse(e.data) as WsServerEvent;

      setDeviceMap(prev => {
        const next = new Map(prev);
        switch (event.type) {
          case 'devices:snapshot':
            next.clear();
            for (const d of event.data) next.set(d.ip, d);
            break;
          case 'device:updated':
          case 'device:added':
            next.set(event.data.ip, event.data);
            break;
          case 'device:removed':
            next.delete(event.data.ip);
            break;
          case 'device:screenshot': {
            const existing = next.get(event.data.ip);
            if (existing) {
              next.set(event.data.ip, {
                ...existing,
                screenshotUrl: `/api/devices/${encodeURIComponent(event.data.ip)}/screenshot?t=${event.data.ts}`,
              });
            }
            break;
          }
        }
        return next;
      });
    };

    ws.onclose = () => {
      setConnected(false);
      reconnectTimer.current = setTimeout(() => {
        retryDelay.current = Math.min(retryDelay.current * 2, 30000);
        connect();
      }, retryDelay.current);
    };

    ws.onerror = () => ws.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [connect]);

  const devices = [...deviceMap.values()];
  const getDevice = useCallback((ip: string) => deviceMap.get(ip), [deviceMap]);

  return (
    <DevicesContext.Provider value={{ devices, getDevice, connected }}>
      {children}
    </DevicesContext.Provider>
  );
}

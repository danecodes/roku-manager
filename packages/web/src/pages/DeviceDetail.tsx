import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useDevices } from '@/hooks/use-devices';
import { useScreenshot } from '@/hooks/use-screenshot';
import { StatusBadge } from '@/components/StatusBadge';
import { RokuLogo } from '@/components/RokuLogo';
import { VirtualRemote } from '@/components/VirtualRemote';
import { DeviceInfoPanel } from '@/components/DeviceInfo';
import { AppList } from '@/components/AppList';
import { CommandPanel } from '@/components/CommandPanel';

export function DeviceDetail() {
  const { ip } = useParams<{ ip: string }>();
  const decodedIp = ip ? decodeURIComponent(ip) : '';
  const { getDevice } = useDevices();
  const device = getDevice(decodedIp);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const { blobUrl, source, refresh } = useScreenshot(
    decodedIp,
    (device?.status === 'online') && autoRefresh,
    device?.activeApp?.id,
    10000,
  );

  if (!device) {
    return (
      <div className="text-center">
        <p className="text-lg text-muted-foreground">Device not found: {decodedIp}</p>
        <Link to="/" className="mt-4 inline-block text-accent hover:underline">Back to Dashboard</Link>
      </div>
    );
  }

  const sourceLabel = source === 'screenshot' ? 'Live' : source === 'icon' ? 'App Icon' : source === 'logo' ? 'Home' : '';

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          &larr; Back
        </Link>
        <h1 className="text-2xl font-bold">{device.info?.friendlyName ?? device.ip}</h1>
        <StatusBadge status={device.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Screenshot */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-medium">
                Live View
                {sourceLabel && <span className="ml-2 text-xs text-muted-foreground">({sourceLabel})</span>}
              </h3>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={e => setAutoRefresh(e.target.checked)}
                    className="rounded"
                  />
                  Auto-refresh
                </label>
                <button
                  onClick={refresh}
                  className="rounded border border-border px-2 py-0.5 text-xs hover:bg-muted"
                >
                  Refresh
                </button>
              </div>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-md bg-muted">
              {device.status !== 'online' ? (
                <div className="flex h-full items-center justify-center">
                  <RokuLogo className="h-20 w-20 opacity-30" />
                </div>
              ) : blobUrl ? (
                <img
                  src={blobUrl}
                  alt="Device screenshot"
                  className={source === 'screenshot' ? 'h-full w-full object-contain' : 'h-full w-full object-contain p-8'}
                />
              ) : source === 'logo' ? (
                <div className="flex h-full items-center justify-center">
                  <RokuLogo className="h-24 w-24" />
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Loading...
                </div>
              )}
            </div>
          </div>

          {/* Device info */}
          {device.info && <DeviceInfoPanel info={device.info} />}

          {/* Installed apps */}
          <AppList ip={decodedIp} />
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <VirtualRemote ip={decodedIp} />
          <CommandPanel ip={decodedIp} />
        </div>
      </div>
    </div>
  );
}

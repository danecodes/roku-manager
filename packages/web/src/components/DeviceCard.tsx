import { Link } from 'react-router-dom';
import type { DeviceRecord } from '@roku-manager/shared';
import { StatusBadge } from './StatusBadge';
import { RokuLogo } from './RokuLogo';
import { useScreenshot } from '@/hooks/use-screenshot';

export function DeviceCard({ device }: { device: DeviceRecord }) {
  const { blobUrl, source } = useScreenshot(
    device.ip,
    device.status === 'online',
    device.activeApp?.id,
    30000,
  );

  return (
    <Link
      to={`/device/${encodeURIComponent(device.ip)}`}
      className="group block rounded-lg border border-border bg-card p-3 transition-colors hover:border-accent/50"
    >
      <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-md bg-muted">
        {device.status !== 'online' ? (
          <div className="flex h-full items-center justify-center">
            <RokuLogo className="h-12 w-12 opacity-30" />
          </div>
        ) : blobUrl ? (
          <img
            src={blobUrl}
            alt={`${device.info?.friendlyName ?? device.ip}`}
            className={source === 'screenshot' ? 'h-full w-full object-cover' : 'h-full w-full object-contain p-4'}
          />
        ) : source === 'logo' ? (
          <div className="flex h-full items-center justify-center">
            <RokuLogo className="h-16 w-16" />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Loading...
          </div>
        )}
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium">
            {device.info?.friendlyName ?? device.ip}
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {device.info?.modelName ?? 'Unknown model'} &middot; {device.ip}
          </p>
          {device.activeApp && device.activeApp.name !== 'Roku' && (
            <p className="mt-1 truncate text-xs text-accent">
              {device.activeApp.name}
            </p>
          )}
        </div>
        <StatusBadge status={device.status} />
      </div>
    </Link>
  );
}

import type { DeviceRecord } from '@roku-manager/shared';
import { DeviceCard } from './DeviceCard';

export function DeviceGrid({ devices }: { devices: DeviceRecord[] }) {
  if (devices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
        <p className="text-lg font-medium text-muted-foreground">No devices found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Click &ldquo;Discover&rdquo; to scan the network for Roku devices
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {devices.map((device) => (
        <DeviceCard key={device.ip} device={device} />
      ))}
    </div>
  );
}

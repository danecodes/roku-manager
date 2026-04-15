import type { DeviceInfo as DeviceInfoType } from '@roku-manager/shared';

const displayFields: [string, keyof DeviceInfoType][] = [
  ['Name', 'friendlyName'],
  ['Model', 'modelName'],
  ['Model #', 'modelNumber'],
  ['Firmware', 'softwareVersion'],
  ['Build', 'softwareBuild'],
  ['Serial', 'serialNumber'],
  ['Network', 'networkType'],
  ['SSID', 'networkName'],
  ['Resolution', 'uiResolution'],
  ['TV', 'isTv'],
];

export function DeviceInfoPanel({ info }: { info: DeviceInfoType }) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <h3 className="border-b border-border px-4 py-2 text-sm font-medium">Device Info</h3>
      <div className="divide-y divide-border">
        {displayFields.map(([label, key]) => (
          <div key={key} className="flex justify-between px-4 py-2 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-mono">{String(info[key] ?? '—')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

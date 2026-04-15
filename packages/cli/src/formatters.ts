import type { DeviceRecord } from '@roku-manager/shared';

export function formatDeviceTable(devices: DeviceRecord[]): string {
  if (devices.length === 0) return 'No devices found.';

  const rows = devices.map(d => ({
    IP: d.ip,
    Name: d.info?.friendlyName ?? '—',
    Model: d.info?.modelName ?? '—',
    Status: d.status,
    App: d.activeApp?.name ?? '—',
  }));

  // Calculate column widths
  const keys = Object.keys(rows[0]) as (keyof typeof rows[0])[];
  const widths = keys.map(k => Math.max(k.length, ...rows.map(r => String(r[k]).length)));

  const header = keys.map((k, i) => k.padEnd(widths[i])).join('  ');
  const sep = widths.map(w => '─'.repeat(w)).join('──');
  const body = rows.map(r => keys.map((k, i) => String(r[k]).padEnd(widths[i])).join('  ')).join('\n');

  return `${header}\n${sep}\n${body}`;
}

export function formatDevice(d: DeviceRecord): string {
  const lines = [
    `IP:       ${d.ip}`,
    `Status:   ${d.status}`,
  ];
  if (d.info) {
    lines.push(
      `Name:     ${d.info.friendlyName}`,
      `Model:    ${d.info.modelName} (${d.info.modelNumber})`,
      `Firmware: ${d.info.softwareVersion} build ${d.info.softwareBuild}`,
      `Serial:   ${d.info.serialNumber}`,
      `Network:  ${d.info.networkType} - ${d.info.networkName}`,
    );
  }
  if (d.activeApp) {
    lines.push(`App:      ${d.activeApp.name} (${d.activeApp.id})`);
  }
  if (d.error) {
    lines.push(`Error:    ${d.error}`);
  }
  return lines.join('\n');
}

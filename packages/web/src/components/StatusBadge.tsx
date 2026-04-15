import type { DeviceStatus } from '@roku-manager/shared';
import { cn } from '@/lib/cn';

const statusStyles: Record<DeviceStatus, string> = {
  online: 'bg-success/20 text-success',
  offline: 'bg-destructive/20 text-destructive',
  unknown: 'bg-warning/20 text-warning',
};

export function StatusBadge({ status }: { status: DeviceStatus }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium', statusStyles[status])}>
      <span className={cn('h-1.5 w-1.5 rounded-full', {
        'bg-success': status === 'online',
        'bg-destructive': status === 'offline',
        'bg-warning': status === 'unknown',
      })} />
      {status}
    </span>
  );
}

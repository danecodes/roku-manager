import { useEffect, useState } from 'react';
import type { InstalledApp } from '@roku-manager/shared';
import { api } from '@/lib/api';

export function AppList({ ip }: { ip: string }) {
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getApps(ip)
      .then(setApps)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [ip]);

  if (loading) {
    return <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">Loading apps...</div>;
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <h3 className="border-b border-border px-4 py-2 text-sm font-medium">
        Installed Apps ({apps.length})
      </h3>
      <div className="max-h-64 divide-y divide-border overflow-y-auto">
        {apps.map((app) => (
          <button
            key={app.id}
            onClick={() => api.launch(ip, app.id).catch(() => {})}
            className="flex w-full items-center justify-between px-4 py-2 text-sm transition-colors hover:bg-muted"
          >
            <span>{app.name}</span>
            <span className="font-mono text-xs text-muted-foreground">v{app.version}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

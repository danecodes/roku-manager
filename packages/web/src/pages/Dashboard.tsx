import { useState } from 'react';
import { useDevices } from '@/hooks/use-devices';
import { DeviceGrid } from '@/components/DeviceGrid';
import { api } from '@/lib/api';

export function Dashboard() {
  const { devices, connected } = useDevices();
  const [discovering, setDiscovering] = useState(false);
  const [addIp, setAddIp] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const handleDiscover = async () => {
    setDiscovering(true);
    try { await api.discover(); } catch {}
    setDiscovering(false);
  };

  const handleAdd = async () => {
    if (!addIp.trim()) return;
    try { await api.addDevice(addIp.trim()); } catch {}
    setAddIp('');
    setShowAdd(false);
  };

  const online = devices.filter(d => d.status === 'online').length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Devices</h1>
          <p className="text-sm text-muted-foreground">
            {devices.length} device{devices.length !== 1 ? 's' : ''} &middot; {online} online
            {!connected && <span className="ml-2 text-warning">Reconnecting...</span>}
          </p>
        </div>

        <div className="flex gap-2">
          {showAdd ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={addIp}
                onChange={e => setAddIp(e.target.value)}
                placeholder="192.168.1.100"
                className="rounded-md border border-border bg-muted px-3 py-1.5 text-sm outline-none focus:border-accent"
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                autoFocus
              />
              <button
                onClick={handleAdd}
                className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground"
              >
                Add
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="rounded-md border border-border px-3 py-1.5 text-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setShowAdd(true)}
                className="rounded-md border border-border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
              >
                Add Device
              </button>
              <button
                onClick={handleDiscover}
                disabled={discovering}
                className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 disabled:opacity-50"
              >
                {discovering ? 'Scanning...' : 'Discover'}
              </button>
            </>
          )}
        </div>
      </div>

      <DeviceGrid devices={devices} />
    </div>
  );
}

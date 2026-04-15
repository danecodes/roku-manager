import { useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { cn } from '@/lib/cn';

interface VirtualRemoteProps {
  ip: string;
}

function RemoteButton({
  label,
  keyName,
  ip,
  className,
  onError,
}: {
  label: string;
  keyName: string;
  ip: string;
  className?: string;
  onError: (msg: string) => void;
}) {
  const [pressed, setPressed] = useState(false);

  const handleClick = useCallback(async () => {
    setPressed(true);
    try {
      await api.keypress(ip, keyName);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Keypress failed');
    } finally {
      setTimeout(() => setPressed(false), 150);
    }
  }, [ip, keyName, onError]);

  return (
    <button
      onClick={handleClick}
      className={cn(
        'flex items-center justify-center rounded-md border border-border bg-muted px-3 py-2 text-xs font-medium transition-all',
        'hover:bg-accent hover:text-accent-foreground',
        pressed && 'scale-90 bg-accent text-accent-foreground',
        className,
      )}
    >
      {label}
    </button>
  );
}

export function VirtualRemote({ ip }: VirtualRemoteProps) {
  const [error, setError] = useState<string | null>(null);

  const onError = useCallback((msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <h3 className="text-sm font-medium text-muted-foreground">Remote Control</h3>

      {error && (
        <div className="w-full rounded-md bg-destructive/20 px-3 py-2 text-xs text-destructive">
          {error}
        </div>
      )}

      {/* Top row: Back, Home, Power */}
      <div className="flex gap-2">
        <RemoteButton label="Back" keyName="Back" ip={ip} onError={onError} />
        <RemoteButton label="Home" keyName="Home" ip={ip} onError={onError} />
        <RemoteButton label="Power" keyName="PowerOff" ip={ip} onError={onError} />
      </div>

      {/* D-pad */}
      <div className="grid grid-cols-3 gap-1">
        <div />
        <RemoteButton label="Up" keyName="Up" ip={ip} className="h-12" onError={onError} />
        <div />
        <RemoteButton label="Left" keyName="Left" ip={ip} className="h-12" onError={onError} />
        <RemoteButton label="OK" keyName="Select" ip={ip} className="h-12 bg-accent/20" onError={onError} />
        <RemoteButton label="Right" keyName="Right" ip={ip} className="h-12" onError={onError} />
        <div />
        <RemoteButton label="Down" keyName="Down" ip={ip} className="h-12" onError={onError} />
        <div />
      </div>

      {/* Playback controls */}
      <div className="flex gap-2">
        <RemoteButton label="Rev" keyName="Rev" ip={ip} onError={onError} />
        <RemoteButton label="Play" keyName="Play" ip={ip} onError={onError} />
        <RemoteButton label="Fwd" keyName="Fwd" ip={ip} onError={onError} />
      </div>

      {/* Utility row */}
      <div className="flex gap-2">
        <RemoteButton label="*" keyName="Info" ip={ip} onError={onError} />
        <RemoteButton label="Replay" keyName="InstantReplay" ip={ip} onError={onError} />
      </div>

      {/* Volume */}
      <div className="flex gap-2">
        <RemoteButton label="Vol -" keyName="VolumeDown" ip={ip} onError={onError} />
        <RemoteButton label="Mute" keyName="VolumeMute" ip={ip} onError={onError} />
        <RemoteButton label="Vol +" keyName="VolumeUp" ip={ip} onError={onError} />
      </div>
    </div>
  );
}

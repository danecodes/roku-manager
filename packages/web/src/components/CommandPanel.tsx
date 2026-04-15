import { useState } from 'react';
import { api } from '@/lib/api';

export function CommandPanel({ ip }: { ip: string }) {
  const [textInput, setTextInput] = useState('');
  const [channelInput, setChannelInput] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const exec = async (label: string, fn: () => Promise<unknown>) => {
    setStatus(`Running: ${label}...`);
    try {
      await fn();
      setStatus(`Done: ${label}`);
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : 'Failed'}`);
    }
    setTimeout(() => setStatus(null), 3000);
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <h3 className="border-b border-border px-4 py-2 text-sm font-medium">Commands</h3>
      <div className="space-y-3 p-4">
        {/* Reboot */}
        <button
          onClick={() => exec('Reboot', () => api.reboot(ip))}
          className="w-full rounded-md bg-destructive/20 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/30"
        >
          Reboot Device
        </button>

        {/* Type text */}
        <div className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            placeholder="Type text..."
            className="flex-1 rounded-md border border-border bg-muted px-3 py-2 text-sm outline-none focus:border-accent"
            onKeyDown={e => {
              if (e.key === 'Enter' && textInput) {
                exec('Type text', () => api.typeText(ip, textInput));
                setTextInput('');
              }
            }}
          />
          <button
            onClick={() => { exec('Type text', () => api.typeText(ip, textInput)); setTextInput(''); }}
            className="rounded-md bg-muted px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
          >
            Send
          </button>
        </div>

        {/* Launch channel */}
        <div className="flex gap-2">
          <input
            type="text"
            value={channelInput}
            onChange={e => setChannelInput(e.target.value)}
            placeholder="Channel ID..."
            className="flex-1 rounded-md border border-border bg-muted px-3 py-2 text-sm outline-none focus:border-accent"
            onKeyDown={e => {
              if (e.key === 'Enter' && channelInput) {
                exec('Launch', () => api.launch(ip, channelInput));
                setChannelInput('');
              }
            }}
          />
          <button
            onClick={() => { exec('Launch', () => api.launch(ip, channelInput)); setChannelInput(''); }}
            className="rounded-md bg-muted px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
          >
            Launch
          </button>
        </div>

        {status && (
          <p className="text-xs text-muted-foreground">{status}</p>
        )}
      </div>
    </div>
  );
}

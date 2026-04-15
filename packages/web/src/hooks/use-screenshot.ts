import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

export type ScreenshotSource = 'screenshot' | 'icon' | 'logo' | 'loading';

export function useScreenshot(
  ip: string,
  enabled: boolean,
  activeAppId: string | null | undefined,
  refreshInterval = 10000,
) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [source, setSource] = useState<ScreenshotSource>('loading');
  const urlRef = useRef<string | null>(null);
  const inflight = useRef(false);

  const revokePrev = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  };

  const setBlob = (blob: Blob, src: ScreenshotSource) => {
    revokePrev();
    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    setBlobUrl(url);
    setSource(src);
  };

  const fetchScreenshot = useCallback(async () => {
    if (inflight.current) return;
    inflight.current = true;
    try {
      // Try live screenshot first
      const res = await fetch(api.screenshotUrl(ip));
      if (res.ok) {
        const ct = res.headers.get('content-type') ?? '';
        if (ct.startsWith('image/')) {
          setBlob(await res.blob(), 'screenshot');
          return;
        }
      }

      // Fall back to active app icon
      if (activeAppId && activeAppId !== '' && activeAppId !== '-1') {
        const iconRes = await fetch(api.iconUrl(ip, activeAppId));
        if (iconRes.ok) {
          const ct = iconRes.headers.get('content-type') ?? '';
          if (ct.startsWith('image/')) {
            setBlob(await iconRes.blob(), 'icon');
            return;
          }
        }
      }

      // Fall back to Roku logo
      setSource('logo');
      setBlobUrl(null);
    } catch {
      setSource('logo');
      setBlobUrl(null);
    } finally {
      inflight.current = false;
    }
  }, [ip, activeAppId]);

  useEffect(() => {
    if (!enabled) return;

    fetchScreenshot();
    const timer = setInterval(fetchScreenshot, refreshInterval);

    return () => {
      clearInterval(timer);
      revokePrev();
      setBlobUrl(null);
      setSource('loading');
    };
  }, [ip, enabled, refreshInterval, fetchScreenshot]);

  return { blobUrl, source, refresh: fetchScreenshot };
}

import { resolve, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DEFAULT_PORT } from '@roku-manager/shared';
import { createApp } from './app.js';

export { createApp } from './app.js';
export { DeviceManager } from './device-manager.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const port = parseInt(process.env.PORT ?? String(DEFAULT_PORT), 10);

  // Look for built web assets
  const webDir = resolve(__dirname, '../../web/dist');
  const hasWebDir = existsSync(webDir);

  const { app } = await createApp({
    port,
    webDir: hasWebDir ? webDir : undefined,
  });

  await app.listen({ port, host: '0.0.0.0' });

  if (hasWebDir) {
    console.log(`Dashboard: http://localhost:${port}`);
  }
}

// Only run main when executed directly (not imported)
const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

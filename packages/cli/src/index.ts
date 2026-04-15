#!/usr/bin/env node

import { Command } from 'commander';
import { writeFile } from 'node:fs/promises';
import { DEFAULT_PORT } from '@roku-manager/shared';
import { ApiClient } from './api-client.js';
import { formatDeviceTable, formatDevice } from './formatters.js';

const program = new Command();

program
  .name('roku-manager')
  .description('Roku Device Manager — manage your Roku device lab')
  .version('0.1.0')
  .option('-s, --server <url>', 'Server URL', process.env.ROKU_MANAGER_URL ?? `http://localhost:${DEFAULT_PORT}`);

function getClient(): ApiClient {
  const opts = program.opts();
  return new ApiClient(opts.server);
}

function output(data: unknown, json: boolean): void {
  if (json) {
    console.log(JSON.stringify(data, null, 2));
  } else if (typeof data === 'string') {
    console.log(data);
  }
}

// --- server command ---
program
  .command('server')
  .description('Start the roku-manager server')
  .option('-p, --port <port>', 'Port to listen on', String(DEFAULT_PORT))
  .action(async (opts) => {
    process.env.PORT = opts.port;
    await import('@roku-manager/server');
  });

// --- discover ---
program
  .command('discover')
  .description('Discover Roku devices on the network')
  .option('--json', 'Output JSON')
  .action(async (opts) => {
    const client = getClient();
    const devices = await client.discover();
    if (opts.json) {
      output(devices, true);
    } else {
      console.log(`Found ${devices.length} new device(s)`);
      if (devices.length > 0) console.log(formatDeviceTable(devices));
    }
  });

// --- list ---
program
  .command('list')
  .description('List all tracked devices')
  .option('--json', 'Output JSON')
  .action(async (opts) => {
    const client = getClient();
    const devices = await client.listDevices();
    output(opts.json ? devices : formatDeviceTable(devices), opts.json);
  });

// --- status ---
program
  .command('status <ip>')
  .description('Show device status')
  .option('--json', 'Output JSON')
  .action(async (ip, opts) => {
    const client = getClient();
    const device = await client.getDevice(ip);
    output(opts.json ? device : formatDevice(device), opts.json);
  });

// --- screenshot ---
program
  .command('screenshot <ip>')
  .description('Capture a screenshot')
  .option('-o, --output <path>', 'Output file path', 'screenshot.png')
  .action(async (ip, opts) => {
    const client = getClient();
    const data = await client.getScreenshot(ip);
    await writeFile(opts.output, data);
    console.log(`Screenshot saved to ${opts.output}`);
  });

// --- reboot ---
program
  .command('reboot <ip>')
  .description('Reboot a device')
  .action(async (ip) => {
    const client = getClient();
    await client.reboot(ip);
    console.log(`Rebooting ${ip}`);
  });

// --- keypress ---
program
  .command('keypress <ip> <key>')
  .description('Send a keypress (e.g. Home, Select, Up, Down, Left, Right, Back)')
  .action(async (ip, key) => {
    const client = getClient();
    await client.keypress(ip, key);
    console.log(`Sent ${key} to ${ip}`);
  });

// --- launch ---
program
  .command('launch <ip> <channelId>')
  .description('Launch a channel')
  .action(async (ip, channelId) => {
    const client = getClient();
    await client.launch(ip, channelId);
    console.log(`Launched ${channelId} on ${ip}`);
  });

// --- type ---
program
  .command('type <ip> <text>')
  .description('Type text on device')
  .action(async (ip, text) => {
    const client = getClient();
    await client.typeText(ip, text);
    console.log(`Typed "${text}" on ${ip}`);
  });

// --- apps ---
program
  .command('apps <ip>')
  .description('List installed apps')
  .option('--json', 'Output JSON')
  .action(async (ip, opts) => {
    const client = getClient();
    const apps = await client.getApps(ip);
    if (opts.json) {
      output(apps, true);
    } else {
      for (const app of apps) {
        console.log(`${app.id.padEnd(8)} ${app.name} (v${app.version})`);
      }
    }
  });

program.parse();

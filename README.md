# roku-manager

A local network Roku device manager with a web dashboard, REST API, and CLI. Discover, monitor, and control your Roku devices from one place.

Built on the [Roku External Control Protocol (ECP)](https://developer.roku.com/docs/developer-program/dev-tools/external-control-api.md) via [`@danecodes/roku-ecp`](https://github.com/danecodes/roku-ecp).

## Features

- **Auto-discovery** — find Roku devices on your network via SSDP
- **Live screenshots** — periodic screen capture with caching and auto-refresh
- **Virtual remote** — full d-pad, playback, volume, and power controls from the browser
- **Real-time updates** — WebSocket pushes device state changes instantly
- **CLI** — manage devices from the terminal
- **REST API** — integrate with your own tools

## Architecture

TypeScript monorepo with four packages:

```
packages/
  shared/    — Types, WebSocket event definitions, constants
  server/    — Fastify API server with device management and WebSocket
  cli/       — Commander-based CLI
  web/       — React 19 + Tailwind CSS v4 dashboard (Vite)
```

## Quick Start

Requires **Node.js 22+**.

```bash
# Install dependencies
npm install

# Start the server and web dashboard in dev mode
npm run dev
```

This starts the API server on `http://localhost:3000` and the Vite dev server on `http://localhost:5173` (proxying API/WS requests to the backend).

### Production

```bash
# Build everything
npm run build

# Start the server (serves the built web dashboard automatically)
npm run dev:server
```

## CLI

The CLI talks to a running roku-manager server.

```bash
# Start the server
npx roku-manager server

# Discover devices on the network
npx roku-manager discover

# List tracked devices
npx roku-manager list

# Device details
npx roku-manager status <ip>

# Send remote commands
npx roku-manager keypress <ip> Home
npx roku-manager launch <ip> <channelId>
npx roku-manager type <ip> "search text"
npx roku-manager reboot <ip>

# Capture a screenshot
npx roku-manager screenshot <ip> -o screen.png

# List installed apps
npx roku-manager apps <ip>
```

All commands support `--json` for machine-readable output. Use `-s <url>` to point at a different server.

## API

All endpoints are prefixed with `/api`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/devices` | List all devices |
| GET | `/api/devices/:ip` | Get device details |
| POST | `/api/devices` | Add a device (`{ ip, password? }`) |
| DELETE | `/api/devices/:ip` | Remove a device |
| POST | `/api/discover` | Trigger SSDP discovery |
| POST | `/api/devices/:ip/keypress` | Send keypress (`{ key }`) |
| POST | `/api/devices/:ip/launch` | Launch channel (`{ channelId, params? }`) |
| POST | `/api/devices/:ip/deeplink` | Deep link (`{ channelId, contentId, mediaType? }`) |
| POST | `/api/devices/:ip/type` | Type text (`{ text }`) |
| POST | `/api/devices/:ip/reboot` | Reboot device |
| GET | `/api/devices/:ip/screenshot` | Get screenshot (PNG/JPEG) |
| GET | `/api/devices/:ip/apps` | List installed apps |
| GET | `/api/devices/:ip/player` | Media player state |
| GET | `/api/devices/:ip/icon/:channelId` | Channel icon (proxied from device) |

### WebSocket

Connect to `/ws` for real-time events:

- `devices:snapshot` — full device list on connect
- `device:updated` — device state changed
- `device:added` / `device:removed`
- `device:screenshot` — new screenshot available
- `discovery:started` / `discovery:complete`

Send `{ type: "keypress", ip, key }` to send remote commands over the socket.

## License

MIT

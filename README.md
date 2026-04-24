# 🎯 Q-Desafío — Multiplayer Online Rooms

A real-time multiplayer "find the odd emoji" game with online rooms (Kahoot style). Multiple devices, 4 languages (English, Spanish, Portuguese, French), same grid for everyone, and scoring by speed.

## 📦 Project structure

```
qdesafio-rooms/
├── client/          # Angular 19 frontend
├── server/          # Node.js + Socket.IO backend
└── README.md        # This file
```

## 🚀 Quick start (local development)

You need **Node.js 20+** installed.

### 1) Start the server

```bash
cd server
npm install
npm run dev
```

The server runs at `http://localhost:3000`.

### 2) Start the client (in another terminal)

```bash
cd client
npm install
npm start
```

Open `http://localhost:4200` in your browser.

### 3) Play with multiple devices on your local Wi-Fi (optional)

If you want to test with your phone/another laptop while the server runs on your PC:

1. Find your PC's local IP (e.g. `192.168.1.42`).
2. Edit `client/src/environments/environment.ts` and change `serverUrl` to `http://192.168.1.42:3000`.
3. Restart `npm start` in `client/`.
4. On your phone, open `http://192.168.1.42:4200` (on the same Wi-Fi).

## 🌐 Deploying online (free tier recommendation)

**Recommended setup:** Render for the server + Vercel for the client. Both have generous free tiers.

### Step 1 — Deploy the server on Render

1. Push this repo to GitHub.
2. Go to [render.com](https://render.com) and sign up (free).
3. Click **New** → **Web Service** → connect your GitHub repo.
4. Configure:
   - **Name**: `qdesafio-server` (or whatever you want)
   - **Root Directory**: `server`
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Under **Environment Variables**, add:
   - `CLIENT_ORIGIN` = `*` (later you can lock this to your actual client domain)
6. Click **Create Web Service**. Wait ~3 minutes.
7. You'll get a URL like `https://qdesafio-server.onrender.com`. Copy it.

> ⚠️ **Render free tier caveat**: the server sleeps after ~15 minutes of inactivity. The first request after sleep takes ~30 seconds to wake up. For a hobby project that's fine; for production you'd upgrade.

### Step 2 — Deploy the client on Vercel

1. Open `client/src/environments/environment.prod.ts` and replace `serverUrl` with your Render URL:

   ```ts
   export const environment = {
     production: true,
     serverUrl: 'https://qdesafio-server.onrender.com'  // ← your URL
   };
   ```

2. Commit and push the change.
3. Go to [vercel.com](https://vercel.com), sign up (free), **Import Project** from GitHub.
4. Configure:
   - **Root Directory**: `client`
   - **Framework Preset**: Angular
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/qdesafio-client/browser`
5. Deploy. You'll get a URL like `https://qdesafio-rooms.vercel.app`.

### Step 3 — Lock down CORS (optional but recommended)

Go back to Render and change `CLIENT_ORIGIN` to your Vercel URL:
```
CLIENT_ORIGIN = https://qdesafio-rooms.vercel.app
```
Redeploy the server.

### Alternative hosts

- **Railway** (server) — very similar to Render, also free tier.
- **Fly.io** (server) — no sleep on free tier but slightly more complex setup.
- **Netlify** (client) — identical to Vercel for this use case.

## 🎮 How to play

1. **Host** clicks "CREATE ROOM". Gets a 4-letter code (e.g. `K7PF`).
2. **Players** open the app, click "JOIN ROOM", type the code, pick a name and avatar.
3. **Host** picks difficulty (Easy/Medium/Hard/Insane) and number of rounds (1-10), then clicks "START GAME".
4. All players see a 3-2-1 countdown, then the same grid appears on every device — the "odd emoji" is in the same position for everyone.
5. First to tap the different emoji gets the most points (scoring = base points × speed bonus).
6. After all rounds, the podium with confetti is shown. Host can restart or everyone can go home.

## 🌍 Supported languages

- 🇬🇧 English (default)
- 🇪🇸 Spanish
- 🇵🇹 Portuguese
- 🇫🇷 French

Change the language anytime via the flag selector in the top-right corner. Your preference is saved in `localStorage`.

## 🏗️ Tech stack

- **Client**: Angular 19 (standalone components, lazy loading, no SSR)
- **Server**: Node.js + Express + Socket.IO + TypeScript
- **State**: fully server-authoritative (the server holds the truth; clients just render)
- **Real-time**: WebSockets via Socket.IO (falls back to long-polling)

## 📝 Difficulty levels

| Level   | Grid    | Cells | Time limit | Base points |
|---------|---------|-------|------------|-------------|
| Easy    | 5 × 4   | 20    | 15s        | 100         |
| Medium  | 8 × 6   | 48    | 15s        | 200         |
| Hard    | 10 × 8  | 80    | 12s        | 350         |
| Insane  | 14 × 10 | 140   | 10s        | 500         |

Final score = `base × (1 + timeBonus)` where `timeBonus = (timeLimit - elapsed) / timeLimit`. Faster = more points.

## 🛠️ Scripts reference

### Server (`server/`)

| Script          | What it does                                              |
|-----------------|-----------------------------------------------------------|
| `npm run dev`   | Start server with hot-reload (uses `tsx watch`)           |
| `npm run build` | Compile TypeScript to `dist/`                             |
| `npm start`     | Run compiled server (used in production)                  |

### Client (`client/`)

| Script          | What it does                                              |
|-----------------|-----------------------------------------------------------|
| `npm start`     | Dev server with HMR at `http://localhost:4200`            |
| `npm run build` | Production build to `dist/qdesafio-client/browser`        |
| `npm test`      | Run unit tests (karma + jasmine)                          |

## 🐛 Troubleshooting

**"Could not connect to the server"** — check that the server is running and that `serverUrl` in `environment.ts` matches.

**"CORS error" in browser console** — verify `CLIENT_ORIGIN` in the server's env matches your client URL (or set it to `*` while testing).

**"Room not found"** after creating one, on another device — the client devices are connecting to different servers. Verify both use the same `serverUrl`.

**First request after ~15 min is very slow** (Render free tier) — the server was asleep. It'll respond after the initial wake-up (~30s).

## 📄 License

MIT — do whatever you want with it.

# Live Chaos Show — Interactive Multiplayer Stream Simulator

## Architecture
- `web/`: React + TypeScript + Vite + Tailwind CSS frontend (Port `5173`)
- `api/`: Node.js + Express + WebSocket (`ws`) real-time room & bot server (Port `3001`)

## How to Run

### 1. Start the Backend (`api/`)
```bash
cd api
npm install
npm start
```
The WebSocket & HTTP server runs on `http://localhost:3001`.

### 2. Start the Frontend (`web/`)
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

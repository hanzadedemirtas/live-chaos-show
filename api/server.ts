import express from "express";
import cors from "cors";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const wss = new WebSocketServer({ server });

type RoomId = "dugun" | "cenaze" | "siragecesi" | "manifest";

interface PlayerState {
  id: string;
  name: string;
  roomId: RoomId;
  hype: number;
  coins: number;
  sabotageGiven: number;
  sabotageTaken: number;
  activeSabotage: { type: string; by: string; expiresAt: number } | null;
  isBot?: boolean;
  avatarColor: string;
}

interface ChatMessage {
  id: string;
  roomId: RoomId;
  sender: string;
  text: string;
  isSystem?: boolean;
  highlight?: boolean;
}

interface RoomState {
  musicMode: "default" | "alt";
  baglamaSpeed: number;
  chestActive: boolean;
  chestId: string | null;
}

const COLORS = ["#ec4899", "#8b5cf6", "#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#14b8a6"];
const players = new Map<string, PlayerState>();
const clients = new Map<string, WebSocket>();

const rooms: Record<RoomId, RoomState> = {
  dugun: { musicMode: "default", baglamaSpeed: 1, chestActive: false, chestId: null },
  cenaze: { musicMode: "default", baglamaSpeed: 1, chestActive: false, chestId: null },
  siragecesi: { musicMode: "default", baglamaSpeed: 1, chestActive: false, chestId: null },
  manifest: { musicMode: "default", baglamaSpeed: 1, chestActive: false, chestId: null },
};

const BOT_SEED: Array<{ id: string; name: string; roomId: RoomId; hype: number }> = [
  { id: "bot-1", name: "Limon 125", roomId: "dugun", hype: 140 },
  { id: "bot-2", name: "Osman Demir", roomId: "dugun", hype: 210 },
  { id: "bot-3", name: "sude aytan", roomId: "dugun", hype: 95 },
  { id: "bot-4", name: "Mahidevran Sultan", roomId: "cenaze", hype: 185 },
  { id: "bot-5", name: "Can Uzun", roomId: "cenaze", hype: 130 },
  { id: "bot-6", name: "Zehra Taş", roomId: "cenaze", hype: 75 },
  { id: "bot-7", name: "berat.kahreman", roomId: "siragecesi", hype: 240 },
  { id: "bot-8", name: "Yaren21", roomId: "siragecesi", hype: 150 },
  { id: "bot-9", name: "ibo.Mp4", roomId: "siragecesi", hype: 110 },
  { id: "bot-10", name: "Mina VIP", roomId: "manifest", hype: 220 },
  { id: "bot-11", name: "Sueda_Fan", roomId: "manifest", hype: 165 },
  { id: "bot-12", name: "LidyaGlow", roomId: "manifest", hype: 120 },
];

BOT_SEED.forEach((b, idx) => {
  players.set(b.id, {
    id: b.id,
    name: b.name,
    roomId: b.roomId,
    hype: b.hype,
    coins: 100,
    sabotageGiven: idx % 3,
    sabotageTaken: (idx + 1) % 3,
    activeSabotage: null,
    isBot: true,
    avatarColor: COLORS[idx % COLORS.length],
  });
});

function broadcastState() {
  const now = Date.now();
  players.forEach((p) => {
    if (p.activeSabotage && p.activeSabotage.expiresAt <= now) {
      p.activeSabotage = null;
    }
  });
  const payload = JSON.stringify({
    type: "STATE_SYNC",
    players: Array.from(players.values()),
    rooms,
  });
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(payload);
  });
}

function broadcastChat(msg: ChatMessage) {
  const payload = JSON.stringify({ type: "CHAT", message: msg });
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(payload);
  });
}

function broadcastEffect(roomId: RoomId, effect: string, actor: string, target?: string) {
  const payload = JSON.stringify({ type: "EFFECT", roomId, effect, actor, target });
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(payload);
  });
}

const BOT_LINES: Record<RoomId, string[]> = {
  dugun: ["HALAY", "davulun üstüne kim çıktı öyle ahahaha", "havayı değiştirin roman havası gelsin!!", "kaynana piste indi dağılın", "300 beğeni yap halaya katıl :)"],
  cenaze: ["MUSTAFA", "şehzademiz 38 yaşındaydı beyim...", "en ön safa geçip omuz verin", "mustafa cok komik duruyon", "safları sıklaştıralım beyler"],
  siragecesi: ["KÖFTE", "bağlamacı uçtu yetişemiyoruz!!", "tavandan çiğ köfte yağıyor", "gecenin ustası kim olacak", "acıyı fazla kaçırmışlar yanıyoruz"],
  manifest: ["DANS", "manifest kızları sahneyi yaktı!!", "önümden telefonunu çek göremiyorum!", "drop gelsin herkes zıplasın", "sahne önü bariyeri yıkılıyor"],
};

setInterval(() => {
  const roomIds: RoomId[] = ["dugun", "cenaze", "siragecesi", "manifest"];
  const randomRoom = roomIds[Math.floor(Math.random() * roomIds.length)];
  const roomBots = Array.from(players.values()).filter((p) => p.isBot && p.roomId === randomRoom);
  if (roomBots.length > 0) {
    const bot = roomBots[Math.floor(Math.random() * roomBots.length)];
    bot.hype += Math.floor(Math.random() * 14) + 5;
    const lines = BOT_LINES[randomRoom];
    const line = lines[Math.floor(Math.random() * lines.length)];
    broadcastChat({
      id: Date.now() + "-" + Math.random(),
      roomId: randomRoom,
      sender: bot.name,
      text: line,
      highlight: ["HALAY", "MUSTAFA", "KÖFTE", "DANS"].includes(line),
    });
  }
  rooms.siragecesi.baglamaSpeed = Math.max(1, rooms.siragecesi.baglamaSpeed - 0.12);
  broadcastState();
}, 3200);

setInterval(() => {
  const roomIds: RoomId[] = ["dugun", "cenaze", "siragecesi", "manifest"];
  roomIds.forEach((r) => {
    rooms[r].chestActive = true;
    rooms[r].chestId = r + "-" + Date.now();
  });
  broadcastState();
}, 26000);

wss.on("connection", (ws) => {
  let playerId = "";
  ws.on("message", (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.type === "JOIN") {
        playerId = data.id;
        clients.set(playerId, ws);
        const existing = players.get(playerId);
        players.set(playerId, {
          id: playerId,
          name: (data.name || "Misafir").slice(0, 18),
          roomId: data.roomId || "dugun",
          hype: existing ? existing.hype : 40,
          coins: existing ? existing.coins : 100,
          sabotageGiven: existing ? existing.sabotageGiven : 0,
          sabotageTaken: existing ? existing.sabotageTaken : 0,
          activeSabotage: null,
          avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
        broadcastChat({ id: Date.now() + "-" + Math.random(), roomId: data.roomId || "dugun", sender: "SİSTEM", text: data.name + " canlı yayına katıldı!", isSystem: true });
        broadcastState();
      }
      if (data.type === "SWITCH_ROOM" && playerId && players.has(playerId)) {
        players.get(playerId)!.roomId = data.roomId;
        broadcastState();
      }
      if (data.type === "TAP" && playerId && players.has(playerId)) {
        const p = players.get(playerId)!;
        const amount = Math.min(15, Math.max(1, Number(data.amount) || 1));
        p.hype += amount * 3;
        if (data.bonusCoin) p.coins += 5;
        if (p.roomId === "siragecesi") rooms.siragecesi.baglamaSpeed = Math.min(4.2, rooms.siragecesi.baglamaSpeed + 0.18);
        broadcastState();
      }
      if (data.type === "CHAT_MSG" && playerId && players.has(playerId)) {
        const p = players.get(playerId)!;
        const text = String(data.text || "").trim().slice(0, 80);
        if (!text) return;
        const magicWords: Record<RoomId, string> = { dugun: "HALAY", cenaze: "MUSTAFA", siragecesi: "KÖFTE", manifest: "DANS" };
        const isMagic = text.toUpperCase().includes(magicWords[p.roomId]);
        if (isMagic) {
          p.hype += 35;
          if (p.roomId === "siragecesi") rooms.siragecesi.baglamaSpeed = Math.min(4.5, rooms.siragecesi.baglamaSpeed + 0.5);
          broadcastEffect(p.roomId, "MAGIC_WORD", p.name);
        }
        broadcastChat({ id: Date.now() + "-" + Math.random(), roomId: p.roomId, sender: p.name, text, highlight: isMagic });
        broadcastState();
      }
      if (data.type === "TOGGLE_MUSIC" && playerId && players.has(playerId)) {
        const p = players.get(playerId)!;
        const r = rooms[p.roomId];
        r.musicMode = r.musicMode === "default" ? "alt" : "default";
        broadcastChat({ id: Date.now() + "-" + Math.random(), roomId: p.roomId, sender: "DJ & SAHNE", text: p.name + " yayının havasını ve müziğini değiştirdi!", isSystem: true });
        broadcastEffect(p.roomId, "MUSIC_SWITCH", p.name);
        broadcastState();
      }
      if (data.type === "SABOTAGE" && playerId && players.has(playerId)) {
        const actor = players.get(playerId)!;
        const target = players.get(data.targetId);
        if (!target || target.id === actor.id || actor.coins < 15) return;
        actor.coins -= 15;
        const stolen = Math.min(25, target.coins);
        target.coins -= stolen;
        actor.coins += stolen;
        target.hype = Math.max(0, target.hype - 45);
        actor.sabotageGiven += 1;
        target.sabotageTaken += 1;
        target.activeSabotage = { type: data.sabotageType || "NAZAR", by: actor.name, expiresAt: Date.now() + 5500 };
        broadcastChat({ id: Date.now() + "-" + Math.random(), roomId: actor.roomId, sender: "KAOS", text: "⚡ " + actor.name + ", " + target.name + " adlı oyuncuya " + data.label + " attı ve " + stolen + " jeton çaldı!", isSystem: true });
        broadcastEffect(actor.roomId, "SABOTAGE", actor.name, target.name);
        broadcastState();
      }
      if (data.type === "CLAIM_CHEST" && playerId && players.has(playerId)) {
        const actor = players.get(playerId)!;
        const r = rooms[actor.roomId];
        if (!r.chestActive) return;
        r.chestActive = false;
        r.chestId = null;
        if (Math.random() < 0.7) {
          actor.coins += 50;
          actor.hype += 80;
          broadcastChat({ id: Date.now() + "-" + Math.random(), roomId: actor.roomId, sender: "SANDIK", text: "🎁 " + actor.name + " Kaos Sandığını kaptı! +50 Jeton ve Mega Hype kazandı!", isSystem: true });
          broadcastEffect(actor.roomId, "CHEST_WIN", actor.name);
        } else {
          actor.coins = Math.max(0, actor.coins - 20);
          actor.activeSabotage = { type: "NAZAR_TUZAGI", by: "Sahte Sandık", expiresAt: Date.now() + 5000 };
          broadcastChat({ id: Date.now() + "-" + Math.random(), roomId: actor.roomId, sender: "TUZAK", text: "🧿 Eyvah! " + actor.name + " sahte sandığı açtı ve Nazar Tuzağına yakalandı!", isSystem: true });
          broadcastEffect(actor.roomId, "CHEST_TRAP", actor.name);
        }
        broadcastState();
      }
    } catch {}
  });
  ws.on("close", () => {
    if (playerId) {
      clients.delete(playerId);
      players.delete(playerId);
      broadcastState();
    }
  });
});

app.get("/health", (_req, res) => res.json({ ok: true, players: players.size }));
server.listen(3001, () => console.log("Live Chaos API listening on http://localhost:3001"));

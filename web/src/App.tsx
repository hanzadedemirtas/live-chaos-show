import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown, ChevronUp, Flame, Heart, MessageCircle,
  Music, Search, Send, ShieldAlert, Sparkles, Trophy, Users,
  Volume2, VolumeX, Zap,
} from "lucide-react";
import type { ChatMessage, PlayerState, RoomId, RoomMeta, RoomState } from "./types";
import { StageRenderer } from "./components/StageRenderer";
import { YouTubeMusicBridge } from "./components/YouTubeMusicBridge";
import { soundEngine } from "./utils/soundEngine";

type ExtendedRoomMeta = RoomMeta & { searchQuery: string; centerBanner: string };

const EXTENDED_ROOMS: ExtendedRoomMeta[] = [
  {
    id: "dugun",
    title: "Hamam Böceği Köy Düğünü",
    hostName: "Eğlence Meydanı",
    searchQuery: "halay yayını nasıl yapılır ücretsiz",
    centerBanner: "YAYINDAYIZ HALAYA KOŞŞ",
    bannerText: "300 BEĞENİ YAP HALAYA KATIL :) • HALAY YAZ",
    ruleAlert: "⚠️ Hype kasarak 1. ol ve DAVULUN ÜSTÜNE ÇIK! Sağdaki butonla Roman havasına geç!",
    magicWord: "HALAY",
    defaultMusicLabel: "Halay Modu",
    altMusicLabel: "Roman Havası",
    hashtags: "Tüm halay severler yayındayız 💃 #tiktoklive #livehighlights",
    sabotages: [
      { id: "NAZAR", label: "Nazar Değdir", icon: "🧿", desc: "Rakibi küçültür ve 25 jeton çalar" },
      { id: "KAYNANA", label: "Zorla Kaynana Yap", icon: "🧣", desc: "Başına eşarp takıp piste iter" },
      { id: "DAVUL_DARLA", label: "Davulcuyu Başına Dik", icon: "🥁", desc: "Ekranını sallar ve puan kırar" },
    ],
  },
  {
    id: "cenaze",
    title: "Şehzade Mustafa Cenazesi",
    hostName: "Divan-ı Hümayun",
    searchQuery: "şehzade mustafa cenaze yayını",
    centerBanner: "SAFLARA KATIL • TABUTA OMUZ VER",
    bannerText: "Saflara katıl MUSTAFA yaz • En ön safa omuz ver",
    ruleAlert: "⚠️ Bu yayında eğlence yasak! Hype kas veya MUSTAFA yazıp tabuta omuz ver!",
    magicWord: "MUSTAFA",
    defaultMusicLabel: "Ağır Ney",
    altMusicLabel: "Merasim Köşü",
    hashtags: "şehzademiz 38 yaşındaydı beyim.. #şehzademustafa",
    sabotages: [
      { id: "SURGUN", label: "Hünkarım Ferman Var", icon: "📜", desc: "En arka safa sürgün eder" },
      { id: "NAZAR", label: "Nazar Değdir", icon: "🧿", desc: "25 jeton çalar ve geri atar" },
      { id: "SUSTURMA", label: "Divandan Men Et", icon: "🤫", desc: "5 saniye geçici susturur" },
    ],
  },
  {
    id: "siragecesi",
    title: "Çiğ Köfteli Sıra Gecesi",
    hostName: "PokerL1v3 • Sıra Gecesi",
    searchQuery: "sıra gecesi canlı yayın çiğ köfte",
    centerBanner: "YORUM YAZ, YERİNİ AL!",
    bannerText: "KÖFTE YAZ • Hype arttıkça bağlama insanüstü hızlanır!",
    ruleAlert: "⚠️ Ne kadar çok tap/sohbet, o kadar HIZLI BAĞLAMA! Zirveye çık, Gecenin Ustası ol!",
    magicWord: "KÖFTE",
    defaultMusicLabel: "Klasik Sıra",
    altMusicLabel: "İnsanüstü Hız",
    hashtags: "KAÇTIRDIM DİYE ÜZÜLMEYİN HERGÜN SİZLERLE BİRLİKTEYİM #sıragecesi",
    sabotages: [
      { id: "ACI_BIBER", label: "Acı Biber Saldırısı", icon: "🌶️", desc: "Ağızdan alev çıkartıp zıplatır" },
      { id: "MAKAM_BOZ", label: "Makamı Boz", icon: "🎻", desc: "Ritmimi bozar ve jeton çalar" },
      { id: "KOFTE_YAPISTIR", label: "Çiğ Köfte Yapıştır", icon: "🫓", desc: "Üstünü çiğ köfte yapar" },
    ],
  },
  {
    id: "manifest",
    title: "Manifest Konseri (Club & VIP)",
    hostName: "Manifest Official Club",
    searchQuery: "manifest canlı konser sahne önü",
    centerBanner: "SAHNEYE FIRLA • KOREOGRAFİYE KATIL",
    bannerText: "DANS YAZ • Bariyeri aş ve Manifest kızlarıyla sahneye çık!",
    ruleAlert: "⚠️ Club modunda Hype kasarak sahneye fırla veya rakibin önüne DEV TELEFON koy!",
    magicWord: "DANS",
    defaultMusicLabel: "Club Beat",
    altMusicLabel: "Drop Koreografi",
    hashtags: "Manifest kızları sahnede! #manifest #clublive #sahneönü",
    sabotages: [
      { id: "TELEFON", label: "Önümü Kapattın!", icon: "📱", desc: "5 sn önüne dev telefon ekranı koyar" },
      { id: "BARIYER", label: "Bariyer Arkasına At", icon: "🚧", desc: "En arka sıraya ışınlar" },
      { id: "PLAYBACK", label: "Playback Hatası", icon: "🎤", desc: "Dans senkronunu bozar" },
    ],
  },
];

const INITIAL_CROWD: PlayerState[] = [
  { id: "b1", name: "Limon 125", roomId: "dugun", hype: 280, coins: 120, sabotageGiven: 2, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#ec4899" },
  { id: "b2", name: "Osman Demir", roomId: "dugun", hype: 235, coins: 100, sabotageGiven: 1, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#f59e0b" },
  { id: "b3", name: "sude aytan", roomId: "dugun", hype: 195, coins: 100, sabotageGiven: 0, sabotageTaken: 2, activeSabotage: null, isBot: true, avatarColor: "#10b981" },
  { id: "b4", name: "Mina", roomId: "dugun", hype: 170, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#38bdf8" },
  { id: "b5", name: "EMİR", roomId: "dugun", hype: 155, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#a855f7" },
  { id: "b6", name: "selimdyk", roomId: "dugun", hype: 140, coins: 100, sabotageGiven: 2, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#f43f5e" },
  { id: "b7", name: "Ceylin", roomId: "dugun", hype: 125, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#facc15" },
  { id: "b8", name: "Payzin", roomId: "dugun", hype: 110, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#14b8a6" },
  { id: "b9", name: "Yağmur", roomId: "dugun", hype: 95, coins: 100, sabotageGiven: 0, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#fb923c" },
  { id: "b10", name: "Zeynep", roomId: "dugun", hype: 85, coins: 100, sabotageGiven: 1, sabotageTaken: 2, activeSabotage: null, isBot: true, avatarColor: "#ec4899" },
  { id: "c1", name: "Mahidevran Sultan", roomId: "cenaze", hype: 260, coins: 110, sabotageGiven: 1, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#8b5cf6" },
  { id: "c2", name: "Can Uzun", roomId: "cenaze", hype: 240, coins: 105, sabotageGiven: 2, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#3b82f6" },
  { id: "c3", name: "Zehra Taş", roomId: "cenaze", hype: 195, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#10b981" },
  { id: "c4", name: "Emir Hakan", roomId: "cenaze", hype: 180, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#f59e0b" },
  { id: "c5", name: "Mehmet Tarcan", roomId: "cenaze", hype: 160, coins: 100, sabotageGiven: 0, sabotageTaken: 2, activeSabotage: null, isBot: true, avatarColor: "#ec4899" },
  { id: "c6", name: "esengülsözdemir", roomId: "cenaze", hype: 145, coins: 100, sabotageGiven: 1, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#14b8a6" },
  { id: "c7", name: "halilsrs", roomId: "cenaze", hype: 130, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#f43f5e" },
  { id: "c8", name: "selmasgrr", roomId: "cenaze", hype: 115, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#a855f7" },
  { id: "s1", name: "berat.kahreman", roomId: "siragecesi", hype: 290, coins: 130, sabotageGiven: 3, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#ef4444" },
  { id: "s2", name: "gece", roomId: "siragecesi", hype: 230, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#38bdf8" },
  { id: "s3", name: "Sukru", roomId: "siragecesi", hype: 195, coins: 100, sabotageGiven: 0, sabotageTaken: 2, activeSabotage: null, isBot: true, avatarColor: "#f59e0b" },
  { id: "s4", name: "Afitap", roomId: "siragecesi", hype: 175, coins: 100, sabotageGiven: 1, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#ec4899" },
  { id: "s5", name: "BUSE PEHLİVAN", roomId: "siragecesi", hype: 155, coins: 100, sabotageGiven: 2, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#10b981" },
  { id: "s6", name: "CEYLİN.00", roomId: "siragecesi", hype: 140, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#a855f7" },
  { id: "s7", name: "İbo.Mp4", roomId: "siragecesi", hype: 120, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#14b8a6" },
  { id: "s8", name: "Yaren21", roomId: "siragecesi", hype: 105, coins: 100, sabotageGiven: 0, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#facc15" },
  { id: "m1", name: "Mina VIP", roomId: "manifest", hype: 270, coins: 120, sabotageGiven: 2, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#ec4899" },
  { id: "m2", name: "LidyaGlow", roomId: "manifest", hype: 215, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#a855f7" },
  { id: "m3", name: "Sueda_Fan", roomId: "manifest", hype: 185, coins: 100, sabotageGiven: 0, sabotageTaken: 2, activeSabotage: null, isBot: true, avatarColor: "#38bdf8" },
  { id: "m4", name: "EsinClub", roomId: "manifest", hype: 165, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#f43f5e" },
  { id: "m5", name: "Hilal_Stans", roomId: "manifest", hype: 145, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#facc15" },
  { id: "m6", name: "BaranVIP", roomId: "manifest", hype: 130, coins: 100, sabotageGiven: 2, sabotageTaken: 0, activeSabotage: null, isBot: true, avatarColor: "#10b981" },
  { id: "m7", name: "Melisa_x", roomId: "manifest", hype: 115, coins: 100, sabotageGiven: 0, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#f59e0b" },
  { id: "m8", name: "KaanNight", roomId: "manifest", hype: 100, coins: 100, sabotageGiven: 1, sabotageTaken: 1, activeSabotage: null, isBot: true, avatarColor: "#14b8a6" },
];

const AUTO_FEED_COMMENTS: Record<RoomId, Array<{ sender: string; text: string; isSystem?: boolean; highlight?: boolean }>> = {
  dugun: [
    { sender: "SİSTEM", text: "★Mina★ ve EMİR halaya katıldı", isSystem: true },
    { sender: "SİSTEM", text: "sude aytan davulcu oldu", isSystem: true },
    { sender: "SİSTEM", text: "selimdyk ve Ceylin halaya katıldı", isSystem: true },
    { sender: "Osman Demir", text: "HALAY", highlight: true },
    { sender: "Limon 125", text: "davulun üstünden inmeyecem ahahaha" },
    { sender: "Yağmur", text: "havayı bozun roman havası gelsin!!" },
    { sender: "Payzin", text: "kaynana piste indi açılın 🧣" },
  ],
  cenaze: [
    { sender: "nergis", text: "🌹 Rosa gönderdi x1", isSystem: true },
    { sender: "Aysima", text: "mustafa cok komik duruyon" },
    { sender: "bing_bang_bong", text: "Mustafa", highlight: true },
    { sender: "spiderman", text: "aysel git basimdan" },
    { sender: "Mahidevran Sultan", text: "MUSTAFA", highlight: true },
    { sender: "Can Uzun", text: "en ön safa geçtim omuz veriyorum" },
  ],
  siragecesi: [
    { sender: "berat.kahreman", text: "KÖFTE", highlight: true },
    { sender: "gece", text: "bağlamacı insanüstü hıza çıktı yetişin!" },
    { sender: "BUSE PEHLİVAN", text: "tavandan çiğ köfte yağıyor 🫓" },
    { sender: "İbo.Mp4", text: "acıyı fazla kaçırmışlar yanıyoruz 🌶️" },
    { sender: "Yaren21", text: "KÖFTE", highlight: true },
  ],
  manifest: [
    { sender: "Mina VIP", text: "DANS", highlight: true },
    { sender: "LidyaGlow", text: "sahneye fırladım kızlarla dans ediyorum!" },
    { sender: "Sueda_Fan", text: "önümden telefonunu çek göremiyorum 📱" },
    { sender: "BaranVIP", text: "drop gelsin herkes zıplasın 🔥" },
    { sender: "Melisa_x", text: "DANS", highlight: true },
  ],
};

export function App() {
  const [nickname, setNickname] = useState("");
  const [joined, setJoined] = useState(false);
  const [playerId] = useState(() => "user-" + Math.random().toString(36).slice(2, 9));
  const [roomIndex, setRoomIndex] = useState(0);
  const currentMeta = EXTENDED_ROOMS[roomIndex];
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const [players, setPlayers] = useState<PlayerState[]>(INITIAL_CROWD);
  const [rooms, setRooms] = useState<Record<RoomId, RoomState>>({
    dugun: { musicMode: "default", baglamaSpeed: 1.4, chestActive: false, chestId: null },
    cenaze: { musicMode: "default", baglamaSpeed: 1, chestActive: false, chestId: null },
    siragecesi: { musicMode: "default", baglamaSpeed: 1.6, chestActive: false, chestId: null },
    manifest: { musicMode: "default", baglamaSpeed: 1, chestActive: false, chestId: null },
  });
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "init-1", roomId: "dugun", sender: "SİSTEM", text: "★Mina★ ve EMİR halaya katıldı", isSystem: true },
    { id: "init-2", roomId: "dugun", sender: "SİSTEM", text: "sude aytan davulcu oldu", isSystem: true },
    { id: "init-3", roomId: "dugun", sender: "SİSTEM", text: "selimdyk ve Ceylin halaya katıldı", isSystem: true },
    { id: "init-4", roomId: "dugun", sender: "Osman Demir", text: "HALAY", highlight: true },
    { id: "init-5", roomId: "cenaze", sender: "nergis", text: "🌹 Rosa gönderdi x1", isSystem: true },
    { id: "init-6", roomId: "cenaze", sender: "Aysima", text: "mustafa cok komik duruyon" },
    { id: "init-7", roomId: "siragecesi", sender: "berat.kahreman", text: "KÖFTE", highlight: true },
    { id: "init-8", roomId: "manifest", sender: "Mina VIP", text: "DANS", highlight: true },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [tapCount, setTapCount] = useState(0);
  const [hearts, setHearts] = useState<Array<{ id: number; x: number; y: number; color: string }>>([]);
  const [muted, setMuted] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<PlayerState | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [roomBannerVisible, setRoomBannerVisible] = useState(true);
  const [toastAlert, setToastAlert] = useState<string | null>(null);
  const [runnerTrigger, setRunnerTrigger] = useState<{ name: string; id: number } | null>(null);
  const [siraAction, setSiraAction] = useState<{ type: "KOFTE" | "SING" | "DARBUKA"; actor: string; id: number } | null>(null);
  const touchStartY = useRef<number | null>(null);
  const lastWheelTime = useRef<number>(0);
  const feedIdxRef = useRef<number>(0);

  const me = useMemo(
    () =>
      players.find((p) => p.id === playerId) || {
        id: playerId, name: nickname || "Sen", roomId: currentMeta.id, hype: 120, coins: 100,
        sabotageGiven: 0, sabotageTaken: 0, activeSabotage: null, avatarColor: "#ec4899",
      },
    [players, playerId, nickname, currentMeta.id]
  );

  const roomPlayers = useMemo(() => players.filter((p) => p.roomId === currentMeta.id), [players, currentMeta.id]);
  const roomMessages = useMemo(() => messages.filter((m) => m.roomId === currentMeta.id).slice(-5), [messages, currentMeta.id]);

  const showToast = (msg: string) => {
    setToastAlert(msg);
    setTimeout(() => setToastAlert((prev) => (prev === msg ? null : prev)), 3000);
  };

  useEffect(() => {
    if (!joined) return;
    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket("ws://localhost:3001");
      wsRef.current = socket;
      socket.onopen = () => {
        setWsConnected(true);
        socket?.send(JSON.stringify({ type: "JOIN", id: playerId, name: nickname, roomId: currentMeta.id }));
      };
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "STATE_SYNC") {
          setPlayers((prev) => {
            const incomingIds = new Set(data.players.map((p: PlayerState) => p.id));
            const keptBots = prev.filter((p) => p.isBot && !incomingIds.has(p.id));
            return [...data.players, ...keptBots];
          });
          setRooms(data.rooms);
        } else if (data.type === "CHAT") {
          setMessages((prev) => [...prev.slice(-60), data.message]);
        }
      };
      socket.onclose = () => setWsConnected(false);
      socket.onerror = () => setWsConnected(false);
    } catch {
      setWsConnected(false);
    }
    return () => socket?.close();
  }, [joined, playerId, nickname]);

  useEffect(() => {
    if (!joined) return;
    setPlayers((prev) => {
      if (prev.some((p) => p.id === playerId)) return prev;
      return [...prev, { id: playerId, name: nickname, roomId: currentMeta.id, hype: 120, coins: 100, sabotageGiven: 0, sabotageTaken: 0, activeSabotage: null, avatarColor: "#ec4899" }];
    });
    const liveStreamTimer = setInterval(() => {
      const pool = AUTO_FEED_COMMENTS[currentMeta.id];
      const nextComment = pool[feedIdxRef.current % pool.length];
      feedIdxRef.current += 1;
      if (currentMeta.id === "dugun" && nextComment.isSystem && Math.random() < 0.45) {
        const botNames = ["Mina", "EMİR", "Ceylin", "selimdyk", "Yağmur"];
        setRunnerTrigger({ name: botNames[Math.floor(Math.random() * botNames.length)], id: Date.now() });
      }
      setMessages((prev) => [
        ...prev.slice(-45),
        { id: Date.now() + "-" + Math.random(), roomId: currentMeta.id, sender: nextComment.sender, text: nextComment.text, isSystem: nextComment.isSystem, highlight: nextComment.highlight },
      ]);
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.isBot && p.roomId === currentMeta.id && Math.random() < 0.35) return { ...p, hype: p.hype + Math.floor(Math.random() * 10) + 3 };
          if (p.activeSabotage && p.activeSabotage.expiresAt <= Date.now()) return { ...p, activeSabotage: null };
          return p;
        })
      );
      setRooms((prev) => ({
        ...prev,
        siragecesi: { ...prev.siragecesi, baglamaSpeed: Math.max(1.2, prev.siragecesi.baglamaSpeed - 0.1) },
      }));
    }, 1800);
    
    return () => { clearInterval(liveStreamTimer);  };
  }, [joined, playerId, nickname, currentMeta.id]);

  useEffect(() => {
    if (!joined) return;
    const rState = rooms[currentMeta.id];
    soundEngine.updateConfig(currentMeta.id, rState.musicMode, rState.baglamaSpeed);
    setRoomBannerVisible(true);
    const t = setTimeout(() => setRoomBannerVisible(false), 3800);
    if (wsConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "SWITCH_ROOM", roomId: currentMeta.id }));
    } else {
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, roomId: currentMeta.id } : p)));
    }
    return () => clearTimeout(t);
  }, [roomIndex, joined]);

  useEffect(() => {
    if (!joined) return;
    const rState = rooms[currentMeta.id];
    soundEngine.updateConfig(currentMeta.id, rState.musicMode, rState.baglamaSpeed);
  }, [rooms, currentMeta.id, joined]);

  useEffect(() => {
    if (!joined) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT") return;
      if (e.code === "Space") { e.preventDefault(); handleTap(180 + Math.random() * 60, 320 + Math.random() * 80); }
      else if (e.code === "ArrowDown") { e.preventDefault(); goNextRoom(); }
      else if (e.code === "ArrowUp") { e.preventDefault(); goPrevRoom(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const goNextRoom = () => { setSelectedTarget(null); setRoomIndex((prev) => (prev + 1) % EXTENDED_ROOMS.length); };
  const goPrevRoom = () => { setSelectedTarget(null); setRoomIndex((prev) => (prev - 1 + EXTENDED_ROOMS.length) % EXTENDED_ROOMS.length); };

  const handleTap = (clientX: number, clientY: number) => {
    soundEngine.playTapSfx();
    const nextTap = tapCount + 1;
    setTapCount(nextTap);
    const earnedBonusCoin = nextTap % 25 === 0;
    if (earnedBonusCoin) showToast("🎉 25 Tap Kombo! +5 Kaos Jetonu kazandın!");
    const heartColors = ["#ec4899", "#f43f5e", "#facc15", "#a855f7", "#38bdf8"];
    setHearts((prev) => [...prev.slice(-18), { id: Date.now() + Math.random(), x: clientX, y: clientY, color: heartColors[Math.floor(Math.random() * heartColors.length)] }]);
    if (wsConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "TAP", amount: 3, bonusCoin: earnedBonusCoin }));
    }
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, hype: p.hype + 12, coins: earnedBonusCoin ? p.coins + 5 : p.coins } : p)));
    if (currentMeta.id === "siragecesi") {
      setRooms((prev) => ({ ...prev, siragecesi: { ...prev.siragecesi, baglamaSpeed: Math.min(4.5, prev.siragecesi.baglamaSpeed + 0.25) } }));
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatInput("");
    if (wsConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "CHAT_MSG", text: trimmed }));
    }
    const isMagic = trimmed.toUpperCase().includes(currentMeta.magicWord);
    if (isMagic) {
      if (currentMeta.id === "dugun") setRunnerTrigger({ name: nickname, id: Date.now() });
      showToast("🔥 " + currentMeta.magicWord + " komutu tuttu! +45 Hype!");
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, hype: p.hype + 45 } : p)));
    }
    setMessages((prev) => [...prev.slice(-50), { id: String(Date.now()), roomId: currentMeta.id, sender: nickname, text: trimmed, highlight: isMagic }]);
  };

  const triggerSiraAction = (type: "KOFTE" | "SING" | "DARBUKA") => {
    const act = { type, actor: nickname || "Sen", id: Date.now() };
    setSiraAction(act);
    // Kullanıcı "Köfteye geç" diyene kadar pistin ortasında kalır

    if (type === "KOFTE") {
      showToast("🫓 Tepsinin başına geçtin ve çiğ köfte yoğuruyorsun! (+35 Hype)");
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, hype: p.hype + 35 } : p)));
      setMessages((prev) => [...prev.slice(-45), { id: String(Date.now()), roomId: "siragecesi", sender: "SİSTEM", text: "🫓 " + nickname + " sininin başına geçip çiğ köfte yoğurmaya başladı!", isSystem: true }]);
    } else if (type === "SING") {
      showToast("🎤 Mikrofonu aldın: Urfalıyam Ezelden! (+45 Hype)");
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, hype: p.hype + 45 } : p)));
      setMessages((prev) => [...prev.slice(-45), { id: String(Date.now()), roomId: "siragecesi", sender: nickname, text: "🎤 Urfalıyam ezelden, gönlüm geçmez güzelden! 🎶", highlight: true }]);
    } else if (type === "DARBUKA") {
      showToast("🥁 Darbukayı kaptın! Ritim ve bağlama hızlandı! (+40 Hype)");
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, hype: p.hype + 40 } : p)));
      setRooms((prev) => ({ ...prev, siragecesi: { ...prev.siragecesi, baglamaSpeed: Math.min(4.5, prev.siragecesi.baglamaSpeed + 0.7) } }));
      setMessages((prev) => [...prev.slice(-45), { id: String(Date.now()), roomId: "siragecesi", sender: "SİSTEM", text: "🥁 " + nickname + " darbukayı aldı, sıra gecesi coştu!", isSystem: true }]);
    }
  };

  const handleToggleMusic = () => {
    if (wsConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "TOGGLE_MUSIC" }));
    }
    setRooms((prev) => {
      const cur = prev[currentMeta.id];
      const nextMode = cur.musicMode === "default" ? "alt" : "default";
      showToast("🎵 Hava değişti: " + (nextMode === "alt" ? currentMeta.altMusicLabel : currentMeta.defaultMusicLabel) + "!");
      return { ...prev, [currentMeta.id]: { ...cur, musicMode: nextMode } };
    });
  };

  const handleSabotage = (sabotageType: string, label: string) => {
    if (!selectedTarget || selectedTarget.id === playerId) return;
    if (me.coins < 15) { showToast("⚠️ Yetersiz jeton! Sabotaj için 15 Jeton gerekir."); return; }
    soundEngine.playSabotageSfx();
    if (wsConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "SABOTAGE", targetId: selectedTarget.id, sabotageType, label }));
    }
    const stolen = Math.min(25, selectedTarget.coins);
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id === playerId) return { ...p, coins: p.coins - 15 + stolen, sabotageGiven: p.sabotageGiven + 1 };
        if (p.id === selectedTarget.id) {
          return { ...p, coins: p.coins - stolen, hype: Math.max(0, p.hype - 55), sabotageTaken: p.sabotageTaken + 1, activeSabotage: { type: sabotageType, by: nickname, expiresAt: Date.now() + 6000 } };
        }
        return p;
      })
    );
    showToast("⚡ " + selectedTarget.name + " kişisine " + label + " attın ve " + stolen + " jeton çaldın!");
    setSelectedTarget(null);
  };

  

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    setJoined(true);
    setRunnerTrigger({ name: nickname, id: Date.now() });
    soundEngine.startLoop();
  };

  if (!joined) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center bg-[#06060a] p-4 overflow-hidden select-none">
        {/* Arka planda gizemli, ağır çekim neon ışık küreleri */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-pink-600/25 blur-[110px] animate-pulse" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-500/20 blur-[110px] animate-pulse" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-700/15 blur-[130px]" />

        {/* İnce ızgara (grid) dokusu */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Ana Cam (Glassmorphism) Kart */}
        <div className="relative z-10 w-full max-w-[390px] rounded-[34px] bg-white/[0.04] border border-white/15 p-7 shadow-[0_25px_80px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
          {/* Üst Canlı Sinyal Rozeti */}
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 border border-rose-500/35 px-3 py-1">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              <span className="text-[10px] font-black tracking-[0.2em] text-rose-400 uppercase">
                ON AIR • LIVE STREAM
              </span>
            </div>
            <span className="text-[11px] font-semibold text-neutral-400">4 Gizli Akış</span>
          </div>

          {/* Başlık ve Gizemli Tanıtım */}
          <div className="mt-6">
            <h1 className="text-3xl font-black tracking-tight text-white leading-[1.1]">
              Canlı Kaos{" "}
              <span className="bg-gradient-to-r from-pink-500 via-rose-400 to-amber-400 bg-clip-text text-transparent">
                Akışına Bağlan.
              </span>
            </h1>
            <p className="mt-2.5 text-xs leading-relaxed text-neutral-300">
              İçeride seni neyin beklediğini söylemeyeceğiz. Sadece takma adını seç, yayına düş ve kuralları içeride çöz.
            </p>
          </div>

          {/* Spoiler Vermeyen 3 Minimal İpucu */}
          <div className="mt-6 space-y-2.5 rounded-2xl bg-black/45 border border-white/10 p-4">
            <div className="flex items-center gap-3 text-xs text-neutral-200">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-pink-500/15 text-sm">
                👆
              </span>
              <span>
                <strong className="text-white">Dokun & Ritim Tut:</strong> Sahnenin kontrolünü ele geçir.
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-neutral-200">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-sm">
                💬
              </span>
              <span>
                <strong className="text-white">Sihirli Kelimeyi Bul:</strong> Sohbete yaz, başrole fırlatıl.
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-neutral-200">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-sm">
                ↕️
              </span>
              <span>
                <strong className="text-white">Yukarı / Aşağı Kaydır:</strong> Sıradaki yayına atla.
              </span>
            </div>
          </div>

          {/* Anonim Takma Ad Formu */}
          <form onSubmit={handleJoin} className="mt-6 space-y-3">
            <div>
              <input
                type="text"
                maxLength={16}
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Anonim takma adın (örn: gece_kusu_34)..."
                className="w-full rounded-2xl bg-white/[0.07] border border-white/15 px-4 py-3.5 text-sm font-bold text-white placeholder:text-neutral-500 focus:border-pink-500 focus:bg-white/[0.1] focus:outline-none transition"
              />
            </div>
            <button
              type="submit"
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 py-3.5 text-sm font-black tracking-wider text-white shadow-[0_10px_30px_rgba(236,72,153,0.35)] transition hover:brightness-110 active:scale-[0.98]"
            >
              YAYINA BAĞLAN →
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentRoomState = rooms[currentMeta.id];
  const sortedByHype = [...roomPlayers].sort((a, b) => b.hype - a.hype);
  const topSaboteur = [...players].sort((a, b) => b.sabotageGiven - a.sabotageGiven)[0];
  const mostSabotaged = [...players].sort((a, b) => b.sabotageTaken - a.sabotageTaken)[0];

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-neutral-950 overflow-hidden">
      <YouTubeMusicBridge
        roomId={currentMeta.id}
        musicMode={currentRoomState.musicMode}
        baglamaSpeed={currentRoomState.baglamaSpeed}
        muted={muted}
        joined={joined}
      />
      <div
        onClick={(e) => handleTap(e.clientX, e.clientY)}
        onTouchStart={(e) => { touchStartY.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => {
          if (touchStartY.current === null) return;
          const diff = touchStartY.current - e.changedTouches[0].clientY;
          if (diff > 55) goNextRoom();
          else if (diff < -55) goPrevRoom();
          touchStartY.current = null;
        }}
        onWheel={(e) => {
          const now = Date.now();
          if (now - lastWheelTime.current < 650) return;
          if (e.deltaY > 35) { lastWheelTime.current = now; goNextRoom(); }
          else if (e.deltaY < -35) { lastWheelTime.current = now; goPrevRoom(); }
        }}
        className="relative h-full w-full max-w-[430px] sm:h-[94vh] sm:rounded-[34px] sm:border-[3px] sm:border-neutral-800 bg-black shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col justify-between"
      >
        <div className="absolute inset-0">
          <StageRenderer roomId={currentMeta.id} roomState={currentRoomState} players={roomPlayers} currentPlayerId={playerId} runnerTrigger={runnerTrigger} siraAction={siraAction} onSelectTarget={(target) => { if (target.id !== playerId) setSelectedTarget(target); }} />
        </div>
        {hearts.map((h) => (
          <div key={h.id} className="pointer-events-none fixed z-40 animate-float-heart text-2xl" style={{ left: h.x - 12, top: h.y - 12, color: h.color }}>❤️</div>
        ))}
        <div onClick={(e) => e.stopPropagation()} className="relative z-30 flex flex-col gap-1.5 bg-gradient-to-b from-black/80 via-black/35 to-transparent p-3 pt-3">
          <div className="flex items-center justify-between rounded-full bg-black/50 border border-white/25 px-3 py-1.5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs text-white/90 truncate">
              <Search className="h-3.5 w-3.5 text-white shrink-0" />
              <span className="truncate font-medium">{currentMeta.searchQuery}</span>
            </div>
            <span className="ml-2 shrink-0 border-l border-white/25 pl-2 text-xs font-extrabold text-white">Ara</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 rounded-full bg-black/55 pr-3 pl-1 py-0.5 backdrop-blur-md border border-white/10">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-pink-500 to-amber-500 text-[10px] font-black">LIVE</div>
              <div className="leading-tight">
                <p className="text-[11px] font-extrabold text-white max-w-[115px] truncate">{currentMeta.hostName}</p>
                <p className="text-[9px] text-pink-300 font-semibold">{roomIndex + 1}/4 • Hype: {me.hype}</p>
              </div>
              <span className="ml-1 rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white">CANLI</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setShowLeaderboard((v) => !v)} className="flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-black text-black shadow">
                <Trophy className="h-3 w-3" /><span>{me.coins} 🪙</span>
              </button>
              <div className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                <Users className="h-3 w-3 text-pink-400" /><span>{roomPlayers.length * 138}</span>
              </div>
            </div>
          </div>
          {currentMeta.id === "siragecesi" && (
            <div className="w-48 rounded-xl bg-black/65 border border-amber-500/30 p-2 backdrop-blur-md">
              <p className="text-[9px] font-black tracking-wider text-amber-300 mb-1">GECENİN USTALARI</p>
              {sortedByHype.slice(0, 5).map((p, i) => (
                <div key={p.id} className="flex items-center justify-between text-[10px] py-0.5">
                  <span className="truncate font-bold text-white"><span className="text-amber-400 mr-1">{i + 1}</span>{p.name}</span>
                  <span className="font-extrabold text-amber-200">{p.hype * 21}</span>
                </div>
              ))}
            </div>
          )}
          <div className="rounded-lg bg-white/95 px-2.5 py-0.5 text-center shadow border border-black/15">
            <span className="text-[10px] font-black tracking-wide text-black uppercase">{currentMeta.centerBanner}</span>
          </div>
          {roomBannerVisible && (
            <div className="rounded-xl bg-gradient-to-r from-pink-600/95 to-purple-700/95 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg border border-white/25">{currentMeta.ruleAlert}</div>
          )}
          {toastAlert && (
            <div className="rounded-xl bg-amber-400 px-3 py-1.5 text-center text-xs font-black text-black shadow-xl">{toastAlert}</div>
          )}
        </div>
        
        
        <div onClick={(e) => e.stopPropagation()} className="absolute right-2.5 bottom-24 z-30 flex flex-col items-center gap-2.5">
          {currentMeta.id === "siragecesi" && (
            <div className="mb-1 flex flex-col items-end gap-1 text-[9px] font-black">
              <button type="button" onClick={() => triggerSiraAction("KOFTE")} className="rounded-full bg-black/75 px-2.5 py-1 text-rose-300 border border-rose-400/40 hover:bg-rose-600/30 active:scale-95">🫓 Köfteye geç</button>
              <button type="button" onClick={() => triggerSiraAction("SING")} className="rounded-full bg-black/75 px-2.5 py-1 text-amber-300 border border-amber-400/40 hover:bg-amber-600/30 active:scale-95">🎤 Şarkıyı söyle</button>
              <button type="button" onClick={() => triggerSiraAction("DARBUKA")} className="rounded-full bg-black/75 px-2.5 py-1 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-600/30 active:scale-95">🥁 Darbukayı al</button>
            </div>
          )}
          <div className="flex flex-col items-center gap-0.5 rounded-full bg-black/65 p-1 border border-white/15 backdrop-blur-md">
            <button type="button" onClick={goPrevRoom} title="Önceki Yayın" className="rounded-full p-1 text-white hover:bg-white/20 active:scale-90"><ChevronUp className="h-4 w-4" /></button>
            <span className="text-[8px] font-black text-pink-400">KAYDIR</span>
            <button type="button" onClick={goNextRoom} title="Sonraki Yayın" className="rounded-full p-1 text-white hover:bg-white/20 active:scale-90"><ChevronDown className="h-4 w-4" /></button>
          </div>
          <button type="button" onClick={handleToggleMusic} className="flex flex-col items-center gap-0.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-pink-600 to-amber-500 text-white shadow-lg border border-white/30 active:scale-90"><Music className="h-5 w-5" /></div>
            <span className="rounded bg-black/75 px-1.5 py-0.5 text-[8px] font-extrabold text-amber-300">Havayı Boz</span>
          </button>
          <button type="button" onClick={(e) => handleTap(e.clientX, e.clientY)} className="flex flex-col items-center gap-0.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-rose-500 border border-white/20 active:scale-125 transition-transform"><Heart className="h-5 w-5 fill-rose-500" /></div>
            <span className="text-[10px] font-extrabold text-white drop-shadow">{1062 + tapCount}</span>
          </button>
          <button type="button" onClick={() => setShowLeaderboard((v) => !v)} className="flex flex-col items-center gap-0.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-amber-400 border border-white/20"><Flame className="h-4 w-4" /></div>
            <span className="text-[8px] font-bold text-white">Sıralama</span>
          </button>
          <button type="button" onClick={() => { const next = !muted; setMuted(next); soundEngine.setMuted(next); }} className="flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white border border-white/20">
            {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
          </button>
        </div>
        <div onClick={(e) => e.stopPropagation()} className="relative z-30 flex flex-col gap-1.5 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 pt-6">
          <div className="max-h-36 w-[82%] space-y-1 overflow-y-auto no-scrollbar">
            {roomMessages.map((m) => (
              <div key={m.id} className={"rounded-xl px-2.5 py-1 text-xs leading-snug backdrop-blur-sm " + (m.isSystem ? "bg-black/60 border border-amber-400/35 text-amber-200 font-extrabold" : m.highlight ? "bg-pink-600/45 border border-pink-400/50 text-white font-extrabold" : "bg-black/45 text-white")}>
                {!m.isSystem && <span className="mr-1.5 font-extrabold text-pink-300">{m.sender}</span>}
                <span>{m.text}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] text-neutral-200">
            <span className="truncate font-semibold">{currentMeta.hashtags}</span>
            <button type="button" onClick={() => setChatInput(currentMeta.magicWord)} className="ml-2 shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-black text-amber-300 hover:bg-white/25">✨ "{currentMeta.magicWord}" Yaz</button>
          </div>
          <form onSubmit={handleSendChat} className="flex items-center gap-2">
            <div className="relative flex-1">
              <MessageCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={"Yorum ekleyin veya " + currentMeta.magicWord + " yazın..."} className="w-full rounded-full bg-white/15 border border-white/15 py-2 pl-9 pr-3 text-xs text-white placeholder:text-neutral-400 focus:border-pink-500 focus:outline-none" />
            </div>
            <button type="submit" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-600 text-white shadow hover:bg-pink-500"><Send className="h-4 w-4" /></button>
          </form>
        </div>
        {selectedTarget && (
          <div onClick={(e) => { e.stopPropagation(); setSelectedTarget(null); }} className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div onClick={(e) => e.stopPropagation()} className="w-full rounded-3xl bg-neutral-900 border border-pink-500/40 p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div><span className="text-[10px] font-black uppercase text-pink-400">⚡ KAOS SABOTAJ MENÜSÜ</span><h3 className="text-base font-black text-white">Hedef: {selectedTarget.name} ({selectedTarget.coins} 🪙)</h3></div>
                <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-extrabold text-amber-300">15 🪙 → +25 🪙 Çal</span>
              </div>
              <div className="mt-3 space-y-2">
                {currentMeta.sabotages.map((sab) => (
                  <button key={sab.id} type="button" onClick={() => handleSabotage(sab.id, sab.label)} className="flex w-full items-center justify-between rounded-2xl bg-white/5 border border-white/10 p-3 text-left transition hover:bg-pink-600/20 hover:border-pink-500">
                    <div className="flex items-center gap-2.5"><span className="text-2xl">{sab.icon}</span><div><p className="text-xs font-extrabold text-white">{sab.label}</p><p className="text-[11px] text-neutral-400">{sab.desc}</p></div></div>
                    <Zap className="h-4 w-4 text-amber-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {showLeaderboard && (
          <div onClick={(e) => { e.stopPropagation(); setShowLeaderboard(false); }} className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div onClick={(e) => e.stopPropagation()} className="w-full rounded-3xl bg-neutral-900 border border-amber-400/40 p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h3 className="flex items-center gap-1.5 text-sm font-black text-amber-300"><Sparkles className="h-4 w-4" /> CANLI SIRALAMA & KAOS İFŞA TABLOSU</h3>
                <button type="button" onClick={() => setShowLeaderboard(false)} className="text-xs font-bold text-neutral-400 hover:text-white">Kapat ✕</button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-2.5"><p className="text-[10px] font-bold text-rose-300">😈 EN ÇOK SABOTAJ YAPAN</p><p className="mt-0.5 font-black text-white truncate">{topSaboteur?.name || "-"} ({topSaboteur?.sabotageGiven || 0}x)</p></div>
                <div className="rounded-xl bg-purple-950/60 border border-purple-500/40 p-2.5"><p className="text-[10px] font-bold text-purple-300">🤡 EN ÇOK REZİL OLAN</p><p className="mt-0.5 font-black text-white truncate">{mostSabotaged?.name || "-"} ({mostSabotaged?.sabotageTaken || 0}x)</p></div>
              </div>
              <div className="mt-3 space-y-1.5 max-h-52 overflow-y-auto">
                <p className="text-[10px] font-extrabold uppercase text-neutral-400">Bu Yayının Ustaları (Sabotaj atmak için isme tıkla)</p>
                {sortedByHype.map((p, idx) => (
                  <button key={p.id} type="button" onClick={() => { setShowLeaderboard(false); if (p.id !== playerId) setSelectedTarget(p); }} className="flex w-full items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs hover:bg-white/10">
                    <div className="flex items-center gap-2"><span className="font-black text-amber-400">#{idx + 1}</span><span className="font-bold text-white">{p.name}</span>{p.id === playerId && <span className="rounded bg-pink-600 px-1.5 py-0.2 text-[9px] font-bold">SEN</span>}</div>
                    <div className="flex items-center gap-2"><span className="text-neutral-300">{p.coins} 🪙</span><span className="font-black text-pink-400">{p.hype} Hype</span></div>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="flex items-center gap-1"><ShieldAlert className="h-3.5 w-3.5 text-emerald-400" /> Sunucu: {wsConnected ? "Canlı Çok Oyunculu" : "Yerel Canlı Akış"}</span>
                <span>Tap: {tapCount}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

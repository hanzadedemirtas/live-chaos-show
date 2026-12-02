import React, { useEffect, useRef } from "react";
import type { PlayerState, RoomId, RoomState } from "../types";

interface StageRendererProps {
  roomId: RoomId;
  roomState: RoomState;
  players: PlayerState[];
  currentPlayerId: string;
  onSelectTarget: (player: PlayerState) => void;
  runnerTrigger?: { name: string; id: number } | null;
  siraAction?: { type: "KOFTE" | "SING" | "DARBUKA"; actor: string; id: number } | null;
}

interface HitBox {
  player: PlayerState;
  x: number;
  y: number;
  r: number;
}

const MANIFEST_MEMBERS = [
  { name: "Zoktay", hair: "#0284c7", outfit: "#38bdf8", top: "#0369a1", style: "bob" },
  { name: "Esin",   hair: "#9a6b4c", outfit: "#ec4899", top: "#f472b6", style: "long" },
  { name: "Mina",   hair: "#ea580c", outfit: "#f59e0b", top: "#fb923c", style: "long" },
  { name: "Lidya",  hair: "#facc15", outfit: "#e11d48", top: "#fb7185", style: "wavy" },
  { name: "Hilal",  hair: "#09090b", outfit: "#9333ea", top: "#c084fc", style: "pony" },
  { name: "Sueda",  hair: "#fde047", outfit: "#c026d3", top: "#e879f9", style: "pony" },
];

const CROWD_OUTFITS = [
  { hair: "#1f2937", shirt: "#ec4899", stick: "#38bdf8" },
  { hair: "#78350f", shirt: "#8b5cf6", stick: "#f43f5e" },
  { hair: "#facc15", shirt: "#06b6d4", stick: "#facc15" },
  { hair: "#451a03", shirt: "#f43f5e", stick: "#a855f7" },
];

export const StageRenderer: React.FC<StageRendererProps> = ({
  roomId,
  roomState,
  players,
  currentPlayerId,
  onSelectTarget,
  runnerTrigger,
  siraAction,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitBoxesRef = useRef<HitBox[]>([]);
  const stateRef = useRef({ roomId, roomState, players, currentPlayerId, siraAction });
  stateRef.current = { roomId, roomState, players, currentPlayerId, siraAction };

  const runnerRef = useRef<{ name: string; startTime: number } | null>(null);
  useEffect(() => {
    if (runnerTrigger) {
      runnerRef.current = { name: runnerTrigger.name, startTime: performance.now() };
    }
  }, [runnerTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId = 0;

    const drawSabotageOverlay = (x: number, y: number, sabotage?: string | null, t = 0) => {
      if (!sabotage) return;
      ctx.save();
      ctx.translate(x, y);
      if (sabotage === "NAZAR") {
        const pulse = 1 + Math.sin(t * 14) * 0.15;
        ctx.scale(pulse, pulse);
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, -42, 17, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#1d4ed8"; ctx.beginPath(); ctx.arc(0, -42, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, -42, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(0, -42, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#09090b"; ctx.beginPath(); ctx.arc(0, -42, 2, 0, Math.PI * 2); ctx.fill();
      } else if (sabotage === "TELEFON") {
        ctx.fillStyle = "#09090b"; ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-22, -26, 44, 62, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ec4899"; ctx.fillRect(-18, -18, 36, 44);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 8px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("KAYITTA", 0, 2); ctx.fillText("📱 REC", 0, 13);
      } else if (sabotage === "ACI_BIBER") {
        ctx.font = "22px serif"; ctx.textAlign = "center";
        ctx.fillText("🔥🌶️🔥", 0, -44 + Math.sin(t * 15) * 4);
      } else if (sabotage === "DAVUL_DARLA") {
        ctx.font = "22px serif"; ctx.textAlign = "center";
        ctx.fillText("🥁💥🥁", 0, -46 + Math.cos(t * 18) * 5);
      } else if (sabotage === "SURGUN" || sabotage === "BARIYER") {
        ctx.font = "20px serif"; ctx.textAlign = "center";
        ctx.fillText("🚧📜", 0, -45);
      } else if (sabotage === "KOFTE_YAPISTIR") {
        ctx.font = "20px serif"; ctx.textAlign = "center";
        ctx.fillText("🫓💥", 0, -45);
      }
      ctx.restore();
    };

    const drawNamePill = (x: number, y: number, name: string, isMe: boolean, roleTag?: string, scale = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      if (roleTag) {
        ctx.font = "900 10px system-ui, sans-serif";
        const tw = ctx.measureText(roleTag).width + 10;
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.roundRect(-tw / 2, -28, tw, 14, 4); ctx.fill();
        ctx.fillStyle = "#000000"; ctx.textAlign = "center";
        ctx.fillText(roleTag, 0, -18);
      }
      ctx.font = "700 11px system-ui, sans-serif";
      const label = name.length > 14 ? name.slice(0, 13) + "…" : name;
      const w = ctx.measureText(label).width + 16;
      ctx.fillStyle = isMe ? "rgba(219, 39, 119, 0.94)" : "rgba(15, 15, 20, 0.82)";
      ctx.strokeStyle = isMe ? "#fbcfe8" : "rgba(255,255,255,0.3)";
      ctx.lineWidth = isMe ? 1.8 : 1;
      ctx.beginPath(); ctx.roundRect(-w / 2, -12, w, 18, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
      ctx.fillText(label, 0, 1);
      ctx.restore();
    };

    const drawCockroach3D = (
      x: number,
      y: number,
      scale: number,
      phase: number,
      role: "DRUMMER_HERO" | "DRUM_TOP" | "BRIDE" | "KAYNANA" | "HALAY" | "KNEAD" | "RUNNER" | "FALLEN",
      isAlt: boolean,
      sabotage?: string | null
    ) => {
      ctx.save();

      // NAZAR DEĞİNCE PİSTİN ORTASINDA YERE DÜŞME ANIMASYONU!
      if (role === "FALLEN" || sabotage === "NAZAR") {
        const twitch = Math.sin(phase * 14) * 0.08;
        ctx.translate(x, y + 18);
        ctx.rotate(Math.PI / 2 + twitch); // Sırtüstü yere devrilir!
        ctx.scale(scale * 0.95, scale * 0.95);

        // Yerde geniş gölge
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 34, 0, 0, Math.PI * 2); ctx.fill();

        // Havada çırpınan bacaklar
        const legKick = Math.sin(phase * 12) * 8;
        ctx.strokeStyle = "#3e1c0a"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-12, 6); ctx.lineTo(-28, 12 + legKick);
        ctx.moveTo(-12, 16); ctx.lineTo(-28, 22 - legKick);
        ctx.stroke();

        // Gövde
        ctx.fillStyle = "#7c3f20";
        ctx.beginPath(); ctx.ellipse(0, 8, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e7e5e4";
        ctx.beginPath(); ctx.roundRect(-12, -2, 24, 20, 5); ctx.fill();

        // Kafa & Baş dönmesi (X gözler)
        ctx.fillStyle = "#9a522c";
        ctx.beginPath(); ctx.arc(0, -18, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(-5.5, -19, 6, 0, Math.PI * 2); ctx.arc(5.5, -19, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -21); ctx.lineTo(-3, -17); ctx.moveTo(-3, -21); ctx.lineTo(-8, -17);
        ctx.moveTo(3, -21); ctx.lineTo(8, -17); ctx.moveTo(8, -21); ctx.lineTo(3, -17);
        ctx.stroke();

        ctx.restore();
        return;
      }

      let bounce = Math.abs(Math.sin(phase)) * 7 * scale;
      let sway = Math.cos(phase) * 4 * scale;
      let hipTwist = 0;

      if (role === "RUNNER") {
        bounce = Math.abs(Math.sin(phase * 3.5)) * 12 * scale;
        sway = 0;
      } else if (role === "KNEAD") {
        bounce = Math.abs(Math.sin(phase * 2.5)) * 4 * scale;
        sway = 0;
      } else if (isAlt || sabotage === "KAYNANA") {
        bounce = Math.abs(Math.sin(phase * 2.4)) * 6 * scale;
        sway = Math.sin(phase * 2.2) * 10 * scale;
        hipTwist = Math.sin(phase * 4.4) * 0.24;
      }

      ctx.translate(x + sway, y - bounce);
      ctx.scale(scale, scale);

      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.beginPath(); ctx.ellipse(0, 36 + bounce / scale, 19, 6, 0, 0, Math.PI * 2); ctx.fill();

      const legSpeed = role === "RUNNER" ? phase * 4 : phase * 2;
      const legSwing = Math.sin(legSpeed) * (role === "RUNNER" ? 11 : 5);
      ctx.strokeStyle = "#3e1c0a"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, 18); ctx.lineTo(-12, 34 + legSwing);
      ctx.moveTo(8, 18); ctx.lineTo(12, 34 - legSwing);
      ctx.stroke();

      ctx.save();
      ctx.rotate(hipTwist);
      const bodyGrad = ctx.createRadialGradient(-4, 4, 2, 0, 6, 22);
      bodyGrad.addColorStop(0, "#a15830"); bodyGrad.addColorStop(1, "#4a220d");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath(); ctx.ellipse(0, 8, 16, 20, 0, 0, Math.PI * 2); ctx.fill();

      if (role === "BRIDE") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(22, 30); ctx.lineTo(-22, 30); ctx.closePath(); ctx.fill();
      } else if (role === "DRUM_TOP") {
        ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.roundRect(-14, -2, 28, 22, 6); ctx.fill();
      } else if (role === "KNEAD") {
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(-13, -2, 26, 24, 5); ctx.fill();
        ctx.fillStyle = "#dc2626"; ctx.fillRect(-13, 12, 26, 5);
      } else {
        ctx.fillStyle = "#e7e5e4"; ctx.beginPath(); ctx.roundRect(-13, -2, 26, 21, 5); ctx.fill();
      }

      if (role !== "KNEAD") {
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(-7, -5); ctx.lineTo(-7, 3); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(7, -5); ctx.lineTo(7, 3); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      const armWave = isAlt ? Math.sin(phase * 3.5) * 12 : Math.sin(phase) * 4;
      ctx.strokeStyle = "#5c2b12"; ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (role === "KNEAD") {
        const kneadPush = Math.sin(phase * 4.5) * 7;
        ctx.moveTo(-13, 4); ctx.lineTo(-10, 24 + kneadPush);
        ctx.moveTo(13, 4); ctx.lineTo(10, 24 - kneadPush);
      } else if (role === "DRUMMER_HERO") {
        const hit = Math.sin(phase * 3) * 8;
        ctx.moveTo(-15, 2); ctx.lineTo(-22, 16 + hit);
        ctx.moveTo(15, 2); ctx.lineTo(22, 16 - hit);
      } else if (isAlt || role === "DRUM_TOP" || sabotage === "KAYNANA") {
        ctx.moveTo(-14, 2); ctx.lineTo(-26, -6 + armWave); ctx.lineTo(-20, -18 + armWave);
        ctx.moveTo(14, 2); ctx.lineTo(26, -6 - armWave); ctx.lineTo(20, -18 - armWave);
      } else {
        ctx.moveTo(-14, 2); ctx.lineTo(-29, -4 + armWave);
        ctx.moveTo(14, 2); ctx.lineTo(29, -4 + armWave);
      }
      ctx.stroke();

      const headGrad = ctx.createRadialGradient(-4, -20, 2, 0, -18, 16);
      headGrad.addColorStop(0, "#b06238"); headGrad.addColorStop(1, "#52250e");
      ctx.fillStyle = headGrad;
      ctx.beginPath(); ctx.arc(0, -18, 14.5, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "#3e1c0a"; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-5, -30); ctx.quadraticCurveTo(-20, -48 + armWave * 0.4, -26, -38);
      ctx.moveTo(5, -30); ctx.quadraticCurveTo(20, -48 - armWave * 0.4, 26, -38);
      ctx.stroke();

      if (role === "KAYNANA" || sabotage === "KAYNANA") {
        ctx.fillStyle = "#dc2626";
        ctx.beginPath(); ctx.arc(0, -19, 16, Math.PI, 0); ctx.lineTo(17, -5); ctx.lineTo(-17, -5); ctx.closePath(); ctx.fill();
      } else if (role === "BRIDE") {
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.beginPath(); ctx.arc(0, -18, 17, Math.PI, 0); ctx.lineTo(22, 16); ctx.lineTo(-22, 16); ctx.closePath(); ctx.fill();
      }

      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-5.8, -19, 6.5, 0, Math.PI * 2); ctx.arc(5.8, -19, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#111827";
      ctx.beginPath(); ctx.arc(-5.0, -19, 2.9, 0, Math.PI * 2); ctx.arc(6.4, -19, 2.9, 0, Math.PI * 2); ctx.fill();

      if (role === "DRUM_TOP") {
        ctx.fillStyle = "#09090b"; ctx.fillRect(-13, -24, 11, 8); ctx.fillRect(2, -24, 11, 8);
        ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, -20); ctx.lineTo(2, -20); ctx.stroke();
      }

      if (role === "DRUMMER_HERO") {
        const drumPulse = 1 + Math.abs(Math.sin(phase * 3)) * 0.06;
        ctx.save(); ctx.translate(0, 14); ctx.rotate(-0.18); ctx.scale(drumPulse, drumPulse);
        ctx.fillStyle = "#c2410c"; ctx.strokeStyle = "#fef3c7"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-28, -14, 52, 30, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fefce8"; ctx.beginPath(); ctx.ellipse(22, 1, 7, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-20, -13); ctx.lineTo(-10, 15); ctx.lineTo(0, -13); ctx.lineTo(10, 15); ctx.stroke();
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(28, -12); ctx.lineTo(22, 4); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };

    const drawPallbearer3D = (x: number, y: number, scale: number, phase: number, carrySide: "LEFT" | "RIGHT" | "NONE", sabotage?: string | null) => {
      ctx.save();
      const stepY = Math.abs(Math.sin(phase)) * 5 * scale;
      const legStep = Math.sin(phase) * 9;
      ctx.translate(x, y - stepY);
      const s = sabotage === "NAZAR" ? scale * 0.72 : scale;
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(0,0,0,0.38)"; ctx.beginPath(); ctx.ellipse(0, 36 + stepY / s, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1c1917"; ctx.fillRect(-9, 25 + legStep * 0.6, 6, 11); ctx.fillRect(3, 25 - legStep * 0.6, 6, 11);
      ctx.fillStyle = carrySide !== "NONE" ? "#991b1b" : "#3f3f46";
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.lineTo(18, 30); ctx.lineTo(-18, 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "#fef3c7"; ctx.fillRect(-5, -4, 10, 34);
      ctx.strokeStyle = carrySide !== "NONE" ? "#991b1b" : "#52525b"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath();
      if (carrySide === "LEFT") { ctx.moveTo(12, 0); ctx.lineTo(24, -22); ctx.moveTo(-12, 0); ctx.lineTo(-16, 14); }
      else if (carrySide === "RIGHT") { ctx.moveTo(-12, 0); ctx.lineTo(-24, -22); ctx.moveTo(12, 0); ctx.lineTo(16, 14); }
      else { ctx.moveTo(-12, 0); ctx.lineTo(-15, 16 + legStep * 0.4); ctx.moveTo(12, 0); ctx.lineTo(15, 16 - legStep * 0.4); }
      ctx.stroke();
      ctx.fillStyle = "#eab696"; ctx.beginPath(); ctx.arc(0, -16, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, -25, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-9, -28); ctx.lineTo(9, -22); ctx.stroke();
      ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(-3.5, -16, 1.3, 0, Math.PI * 2); ctx.arc(3.5, -16, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    const drawClubFan3D = (x: number, y: number, phase: number, outfitIdx: number, sabotage?: string | null) => {
      const style = CROWD_OUTFITS[outfitIdx % CROWD_OUTFITS.length];
      ctx.save();
      const jump = Math.abs(Math.sin(phase)) * 7;
      const sway = Math.sin(phase * 0.8) * 3;
      ctx.translate(x + sway, y - jump);
      if (sabotage === "NAZAR") ctx.scale(0.7, 0.7);
      ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(0, 26 + jump, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1e1b4b"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(-5, 25); ctx.moveTo(4, 12); ctx.lineTo(5, 25); ctx.stroke();
      ctx.fillStyle = style.shirt; ctx.beginPath(); ctx.roundRect(-9, -4, 18, 18, 5); ctx.fill();
      const wave = Math.sin(phase * 1.4) * 8;
      ctx.strokeStyle = "#f3d2b3"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(-15, 9); ctx.moveTo(8, -1); ctx.lineTo(16, -12 + wave); ctx.stroke();
      ctx.strokeStyle = style.stick; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(16, -12 + wave); ctx.lineTo(22, -26 + wave); ctx.stroke();
      ctx.fillStyle = "#f3d2b3"; ctx.beginPath(); ctx.arc(0, -13, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = style.hair; ctx.beginPath(); ctx.arc(0, -15, 8.5, Math.PI, 0); ctx.fill();
      ctx.restore();
    };

    const drawSiraGecesiPerson = (x: number, y: number, scale: number, phase: number, isStanding: boolean, prop?: "MIC" | "DARBUKA") => {
      ctx.save();
      const sway = isStanding ? Math.sin(phase * 1.6) * 6 * scale : 0;
      const bounce = isStanding ? Math.abs(Math.sin(phase * 2)) * 5 * scale : Math.abs(Math.sin(phase)) * 2;
      ctx.translate(x + sway, y - bounce);
      ctx.scale(scale, scale);
      if (isStanding) {
        ctx.fillStyle = "#1f2937"; ctx.fillRect(-7, 10, 5, 22); ctx.fillRect(2, 10, 5, 22);
        ctx.fillStyle = "#d6d3d1"; ctx.beginPath(); ctx.roundRect(-10, -8, 20, 20, 4); ctx.fill();
        ctx.fillStyle = "#7f1d1d"; ctx.fillRect(-10, -8, 6, 20); ctx.fillRect(4, -8, 6, 20);
      } else {
        ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.ellipse(0, 16, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.roundRect(-10, -4, 20, 18, 4); ctx.fill();
        ctx.fillStyle = "#7f1d1d"; ctx.fillRect(-10, -4, 6, 18); ctx.fillRect(4, -4, 6, 18);
      }
      ctx.fillStyle = "#eab696"; ctx.beginPath(); ctx.arc(0, -14, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(0, -16, 9.5, Math.PI, 0); ctx.fill();

      if (prop === "MIC") {
        ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(15, -14); ctx.stroke();
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(15, -16, 4, 0, Math.PI * 2); ctx.fill();
      } else if (prop === "DARBUKA") {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.roundRect(-13, 3, 26, 15, 4); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.restore();
    };

    // 4 AŞAMALI TRALALA KOREOGRAFİSİ (Hem Manifest kızları hem sahneye çıkan oyuncu için)
    const drawManifestChoreoDancer = (
      baseX: number,
      baseY: number,
      t: number,
      idx: number,
      member: { name: string; hair: string; outfit: string; top: string; style: string },
      isAlt: boolean,
      isPlayerLead = false
    ) => {
      const choreoMove = Math.floor((t / 3.2) % 4);
      const beat = isAlt ? 9.5 : 7.0;
      const phase = t * beat;

      let stepX = 0;
      let jumpY = 0;
      let bodyTilt = 0;
      let headTilt = 0;
      let leftArm = { x: -16, y: -10 };
      let rightArm = { x: 16, y: -10 };

      if (choreoMove === 0) {
        const wave = Math.sin(phase - idx * 0.65);
        jumpY = Math.max(0, wave) * 10;
        bodyTilt = wave * 0.14;
        leftArm = { x: -18, y: -16 - wave * 12 };
        rightArm = { x: 18, y: -16 + wave * 12 };
      } else if (choreoMove === 1) {
        const isCenter = idx === 2 || idx === 3 || isPlayerLead;
        const stepPulse = Math.abs(Math.sin(phase));
        stepX = Math.sin(phase * 0.5 + (idx % 2 === 0 ? 0 : Math.PI)) * 9;
        jumpY = (isCenter ? 14 : 5) * stepPulse;
        leftArm = { x: -20, y: -22 + stepPulse * 6 };
        rightArm = { x: 20, y: -22 + stepPulse * 6 };
      } else if (choreoMove === 2) {
        const hip = Math.sin(phase * 1.2 + idx * 0.3);
        stepX = hip * 8;
        bodyTilt = hip * 0.22;
        headTilt = hip * 0.32;
        jumpY = Math.abs(hip) * 6;
        leftArm = { x: -13, y: 4 };
        rightArm = { x: 19, y: -20 + hip * 8 };
      } else {
        const drop = Math.abs(Math.sin(phase * 1.3));
        jumpY = drop * 16;
        leftArm = { x: -16, y: -25 + drop * 4 };
        rightArm = { x: 16, y: -25 + drop * 4 };
      }

      const x = baseX + stepX;
      const y = baseY - jumpY;

      ctx.save();
      ctx.translate(x, y);
      if (isPlayerLead) ctx.scale(1.12, 1.12);

      ctx.fillStyle = isPlayerLead ? "rgba(250, 204, 21, 0.45)" : "rgba(236, 72, 153, 0.38)";
      ctx.beginPath(); ctx.ellipse(0, 34 + jumpY, 16, 5, 0, 0, Math.PI * 2); ctx.fill();

      const legStride = Math.sin(phase) * 5;
      ctx.strokeStyle = "#f3d2b3"; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-4, 15); ctx.lineTo(-6 - legStride * 0.5, 32);
      ctx.moveTo(4, 15); ctx.lineTo(6 + legStride * 0.5, 32);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-8 - legStride * 0.5, 24, 5, 9);
      ctx.fillRect(3 + legStride * 0.5, 24, 5, 9);

      ctx.save();
      ctx.rotate(bodyTilt);
      ctx.fillStyle = member.top; ctx.fillRect(-8, -5, 16, 9);
      ctx.fillStyle = member.outfit;
      ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(8, 4); ctx.lineTo(13, 16); ctx.lineTo(-13, 16); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = "#f3d2b3"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, -3); ctx.lineTo(leftArm.x, leftArm.y);
      ctx.moveTo(8, -3); ctx.lineTo(rightArm.x, rightArm.y);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(0, -15);
      ctx.rotate(headTilt);
      ctx.fillStyle = member.hair;
      if (member.style === "long" || member.style === "wavy") {
        ctx.beginPath(); ctx.roundRect(-12, -9, 24, 34, 10); ctx.fill();
      } else if (member.style === "pony") {
        ctx.beginPath(); ctx.ellipse(9, -4 + Math.sin(phase * 2) * 5, 6, 15, 0.45, 0, Math.PI * 2); ctx.fill();
      } else if (member.style === "bob") {
        ctx.beginPath(); ctx.roundRect(-11, -9, 22, 20, 8); ctx.fill();
      }
      ctx.fillStyle = "#f3d2b3"; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = member.hair; ctx.beginPath(); ctx.arc(0, -2, 9.5, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(-3, 0, 1.5, 0, Math.PI * 2); ctx.arc(3, 0, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.restore();
      drawNamePill(x, y - (isPlayerLead ? 40 : 34), member.name, isPlayerLead, isPlayerLead ? "🌟 SAHNE BAŞROLÜ" : undefined, isPlayerLead ? 0.92 : 0.78);
    };

    const render = (now: number) => {
      const t = now / 1000;
      const { roomId: curRoom, roomState: curState, players: curPlayers, currentPlayerId: myId, siraAction: curSiraAct } = stateRef.current;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;
      const sorted = [...curPlayers].sort((a, b) => b.hype - a.hype);
      const boxes: HitBox[] = [];

      /* 1. HAMAM BÖCEĞİ KÖY DÜĞÜNÜ (NAZAR YİYEN PİSTİN ORTASINDA YERE DÜŞER!) */
      if (curRoom === "dugun") {
        const isAlt = curState.musicMode === "alt";
        const tempo = isAlt ? 7.6 : 4.8;
        let zoom = 1; let runProgress = -1;
        if (runnerRef.current) {
          const elapsed = (now - runnerRef.current.startTime) / 1000;
          if (elapsed < 3.6) {
            zoom = 1 - Math.sin((elapsed / 3.6) * Math.PI) * 0.28;
            runProgress = Math.min(1, elapsed / 2.6);
          } else runnerRef.current = null;
        }
        ctx.save();
        ctx.translate(W * 0.5, H * 0.5); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.5);

        const bg = ctx.createLinearGradient(0, -H * 0.25, 0, H * 1.25);
        bg.addColorStop(0, "#451a03"); bg.addColorStop(0.38, "#9a3412"); bg.addColorStop(0.4, "#d6c7b2"); bg.addColorStop(1, "#a89882");
        ctx.fillStyle = bg; ctx.fillRect(-W * 0.3, -H * 0.3, W * 1.6, H * 1.6);

        ctx.strokeStyle = "rgba(90, 70, 50, 0.28)"; ctx.lineWidth = 1;
        const horizonY = H * 0.36;
        for (let i = -9; i <= 9; i++) {
          ctx.beginPath(); ctx.moveTo(W / 2 + i * 24, horizonY); ctx.lineTo(W / 2 + i * 110, H * 1.3); ctx.stroke();
        }
        const balloonColors = ["#f43f5e", "#facc15", "#38bdf8", "#a855f7", "#4ade80", "#fb923c"];
        for (let i = -2; i < 13; i++) {
          const bx = (W / 10) * i; const by = H * 0.21 + Math.sin((i / 10) * Math.PI) * 30;
          ctx.fillStyle = balloonColors[Math.abs(i) % balloonColors.length];
          ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
        }

        // Nazar yiyenleri ayır: Pistin ortasında sırtüstü yere düşecekler!
        const fallenPlayers = sorted.filter((p) => p.activeSabotage?.type === "NAZAR");
        const activePlayers = sorted.filter((p) => p.activeSabotage?.type !== "NAZAR");

        const crowd = activePlayers.slice(2, 12);
        const cx = W * 0.5; const cy = H * 0.48; const rx = W * 0.42; const ry = H * 0.14;
        const halayShift = isAlt ? 0 : Math.sin(t * tempo) * 0.18;

        if (!isAlt && crowd.length > 1) {
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3; ctx.beginPath();
          crowd.forEach((_, idx) => {
            const angle = Math.PI * 1.08 + (idx / Math.max(1, crowd.length - 1)) * Math.PI * 0.84 + halayShift;
            const px = cx + Math.cos(angle) * rx; const py = cy + Math.sin(angle) * ry;
            if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }

        crowd.forEach((p, idx) => {
          const angle = Math.PI * 1.08 + (idx / Math.max(1, crowd.length - 1)) * Math.PI * 0.84 + halayShift;
          const px = cx + Math.cos(angle) * rx; const py = cy + Math.sin(angle) * ry;
          const depthScale = 0.65 + ((py - (cy - ry)) / (ry * 2)) * 0.3;
          const role = idx === 0 ? "BRIDE" : idx === 1 ? "KAYNANA" : "HALAY";
          const roleTag = idx === 0 ? "👰 GELİN" : idx === 1 ? "🧣 KAYNANA" : undefined;
          drawCockroach3D(px, py, depthScale, t * tempo + idx * 0.35, role, isAlt, p.activeSabotage?.type);
          drawSabotageOverlay(px, py, p.activeSabotage?.type, t);
          drawNamePill(px, py - 38 * depthScale, p.name, p.id === myId, roleTag, Math.max(0.78, depthScale));
          boxes.push({ player: p, x: px, y: py - 10, r: 28 });
        });

        // PİSTİN ORTASINDA NAZAR YİYİP YERE DÜŞENLER!
        fallenPlayers.forEach((fp, fIdx) => {
          const fx = W * 0.52 + fIdx * 34;
          const fy = H * 0.56 + fIdx * 16;
          drawCockroach3D(fx, fy, 1.0, t, "FALLEN", false, "NAZAR");
          drawSabotageOverlay(fx, fy, "NAZAR", t);
          drawNamePill(fx, fy - 18, fp.name, fp.id === myId, "💫 NAZAR DEĞDİ DÜŞTÜ!", 0.88);
          boxes.push({ player: fp, x: fx, y: fy, r: 30 });
        });

        if (runProgress >= 0 && runnerRef.current) {
          const curX = W * 0.92 + (cx + rx * 0.92 - W * 0.92) * runProgress;
          const curY = H * 0.25 + (cy + 6 - H * 0.25) * runProgress;
          const runScale = 0.55 + runProgress * 0.35;
          drawCockroach3D(curX, curY, runScale, t * 6, "RUNNER", false);
          drawNamePill(curX, curY - 38 * runScale, runnerRef.current.name, true, "🏃 HALAYA KOŞUYOR!", 0.9);
        }

        const drummer = activePlayers[1] || activePlayers[0];
        const drumHeroX = W * 0.36; const drumHeroY = H * 0.69;
        if (drummer) {
          drawCockroach3D(drumHeroX, drumHeroY, 1.3, t * tempo * 1.15, "DRUMMER_HERO", isAlt, drummer.activeSabotage?.type);
          drawSabotageOverlay(drumHeroX, drumHeroY, drummer.activeSabotage?.type, t);
          drawNamePill(drumHeroX, drumHeroY - 56, drummer.name, drummer.id === myId, "🥁 DAVULCU", 1.0);
          boxes.push({ player: drummer, x: drumHeroX, y: drumHeroY, r: 42 });
        }

        const king = activePlayers[0];
        const stageDrumX = W * 0.75; const stageDrumY = H * 0.69;
        ctx.save(); ctx.translate(stageDrumX, stageDrumY);
        ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(0, 26, 44, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.roundRect(-38, -12, 76, 34, 10); ctx.fill();
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();

        if (king) {
          drawCockroach3D(stageDrumX, stageDrumY - 34, 1.0, t * tempo * 1.35, "DRUM_TOP", isAlt, king.activeSabotage?.type);
          drawSabotageOverlay(stageDrumX, stageDrumY - 34, king.activeSabotage?.type, t);
          drawNamePill(stageDrumX, stageDrumY - 78, king.name, king.id === myId, "👑 DAVUL ÜSTÜ", 0.95);
          boxes.push({ player: king, x: stageDrumX, y: stageDrumY - 34, r: 34 });
        }
        ctx.restore();
      }

      /* 2. ŞEHZADE MUSTAFA CENAZESİ (FULL YÜRÜYEN KORTEJ) */
      if (curRoom === "cenaze") {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "#1c1917"); bg.addColorStop(0.32, "#450a0a"); bg.addColorStop(1, "#292524");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Kırmızı halı ve üzerinde aşağı doğru akan altın yürüyüş çizgileri
        ctx.fillStyle = "#7f1d1d";
        ctx.beginPath(); ctx.moveTo(W * 0.34, H * 0.28); ctx.lineTo(W * 0.66, H * 0.28); ctx.lineTo(W * 0.92, H); ctx.lineTo(W * 0.08, H); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3; ctx.stroke();

        const marchOffset = (t * 28) % 44;
        ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
        ctx.lineWidth = 2;
        for (let lineY = H * 0.3 + marchOffset; lineY < H; lineY += 44) {
          const ratio = (lineY - H * 0.28) / (H * 0.72);
          const halfW = W * (0.16 + ratio * 0.26);
          ctx.beginPath(); ctx.moveTo(W * 0.5 - halfW, lineY); ctx.lineTo(W * 0.5 + halfW, lineY); ctx.stroke();
        }

        const walkPhase = t * 4.5;
        const forwardSway = Math.sin(walkPhase * 0.5) * 6;

        // Arkadan öne doğru sürekli adımlayan kalabalık saflar
        const rows = [
          { idxL: 4, idxR: 5, baseY: H * 0.34, sc: 0.65, sp: W * 0.16 },
          { idxL: 6, idxR: 7, baseY: H * 0.42, sc: 0.75, sp: W * 0.22 },
          { idxL: 8, idxR: 9, baseY: H * 0.74, sc: 1.08, sp: W * 0.28 },
        ];
        rows.forEach((row, rIdx) => {
          const pL = sorted[row.idxL]; const pR = sorted[row.idxR];
          const yPos = row.baseY + forwardSway;
          if (pL) {
            drawPallbearer3D(W * 0.5 - row.sp, yPos, row.sc, walkPhase + rIdx, "NONE", pL.activeSabotage?.type);
            drawNamePill(W * 0.5 - row.sp, yPos - 34 * row.sc, pL.name, pL.id === myId, undefined, 0.76);
            boxes.push({ player: pL, x: W * 0.5 - row.sp, y: yPos, r: 24 });
          }
          if (pR) {
            drawPallbearer3D(W * 0.5 + row.sp, yPos, row.sc, walkPhase + rIdx + 0.5, "NONE", pR.activeSabotage?.type);
            drawNamePill(W * 0.5 + row.sp, yPos - 34 * row.sc, pR.name, pR.id === myId, undefined, 0.76);
            boxes.push({ player: pR, x: W * 0.5 + row.sp, y: yPos, r: 24 });
          }
        });

        const rearL = sorted[2]; const rearR = sorted[3];
        const frontL = sorted[0]; const frontR = sorted[1];
        const coffinBaseY = H * 0.56 + forwardSway;

        if (rearL) {
          drawPallbearer3D(W * 0.5 - 38, coffinBaseY - 26, 0.88, walkPhase, "LEFT", rearL.activeSabotage?.type);
          drawNamePill(W * 0.5 - 52, coffinBaseY - 62, rearL.name, rearL.id === myId, "🛡️ OMUZ VEREN", 0.82);
          boxes.push({ player: rearL, x: W * 0.5 - 38, y: coffinBaseY - 26, r: 26 });
        }
        if (rearR) {
          drawPallbearer3D(W * 0.5 + 38, coffinBaseY - 26, 0.88, walkPhase + 0.5, "RIGHT", rearR.activeSabotage?.type);
          drawNamePill(W * 0.5 + 52, coffinBaseY - 62, rearR.name, rearR.id === myId, "🛡️ OMUZ VEREN", 0.82);
          boxes.push({ player: rearR, x: W * 0.5 + 38, y: coffinBaseY - 26, r: 26 });
        }

        ctx.save(); ctx.translate(W * 0.5, coffinBaseY - 14); ctx.rotate(Math.sin(walkPhase) * 0.03);
        ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(0, 62, 42, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#991b1b"; ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-26, -48); ctx.lineTo(26, -48); ctx.lineTo(34, 48); ctx.lineTo(-34, 48); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5; ctx.strokeRect(-18, -36, 36, 74);
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, -30, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fef3c7"; ctx.font = "900 10px serif"; ctx.textAlign = "center";
        ctx.fillText("ŞEHZADE", 0, 4); ctx.fillText("MUSTAFA", 0, 18);
        ctx.restore();

        if (frontL) {
          drawPallbearer3D(W * 0.5 - 46, coffinBaseY + 26, 1.05, walkPhase + 0.5, "LEFT", frontL.activeSabotage?.type);
          drawSabotageOverlay(W * 0.5 - 46, coffinBaseY + 26, frontL.activeSabotage?.type, t);
          drawNamePill(W * 0.5 - 56, coffinBaseY - 14, frontL.name, frontL.id === myId, "👑 EN ÖN SAF", 0.95);
          boxes.push({ player: frontL, x: W * 0.5 - 46, y: coffinBaseY + 26, r: 30 });
        }
        if (frontR) {
          drawPallbearer3D(W * 0.5 + 46, coffinBaseY + 26, 1.05, walkPhase, "RIGHT", frontR.activeSabotage?.type);
          drawSabotageOverlay(W * 0.5 + 46, coffinBaseY + 26, frontR.activeSabotage?.type, t);
          drawNamePill(W * 0.5 + 56, coffinBaseY - 14, frontR.name, frontR.id === myId, "👑 EN ÖN SAF", 0.95);
          boxes.push({ player: frontR, x: W * 0.5 + 46, y: coffinBaseY + 26, r: 30 });
        }
      }

      /* 3. ÇİĞ KÖFTELİ SIRA GECESİ (ŞARKI SÖYLE / DARBUKA BASINCA ÇİĞ KÖFTEDEN KALKIP PİSTİN ORTASINA GEÇER!) */
      if (curRoom === "siragecesi") {
        const speed = curState.baglamaSpeed;
        const fastT = t * (4 + speed * 4.2);
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "#3b1d0e"); bg.addColorStop(0.32, "#5c2b12"); bg.addColorStop(0.34, "#78350f"); bg.addColorStop(1, "#451a03");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = "#991b1b";
        ctx.beginPath(); ctx.roundRect(W * 0.62, H * 0.16, 36, 68, [18, 18, 0, 0]); ctx.fill();
        ctx.beginPath(); ctx.roundRect(W * 0.78, H * 0.18, 36, 68, [18, 18, 0, 0]); ctx.fill();

        ctx.save();
        ctx.fillStyle = "#991b1b"; ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(W * 0.02, H * 0.36); ctx.lineTo(W * 0.45, H * 0.30);
        ctx.lineTo(W * 0.98, H * 0.72); ctx.lineTo(W * 0.42, H * 0.84);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#b91c1c"; ctx.fillRect(W * 0.24, H * 0.48, 54, 38); ctx.strokeRect(W * 0.24, H * 0.48, 54, 38);
        ctx.restore();

        const mePlayer = sorted.find((p) => p.id === myId);
        const others = sorted.filter((p) => p.id !== myId);
        const isMeOnCenterStage = curSiraAct?.type === "SING" || curSiraAct?.type === "DARBUKA";

        const musicians = [
          { p: others[2], x: W * 0.14, y: H * 0.38, tag: "Sazcı", prop: undefined },
          { p: others[3], x: W * 0.12, y: H * 0.46, tag: "🎵 Udi", prop: undefined },
          { p: others[4], x: W * 0.18, y: H * 0.56, tag: "🥁 Darbukacı", prop: "DARBUKA" as const },
          { p: others[5], x: W * 0.16, y: H * 0.68, tag: "🎤 Şarkıcı", prop: "MIC" as const },
        ];
        musicians.forEach((m, idx) => {
          if (!m.p) return;
          drawSiraGecesiPerson(m.x, m.y, 0.88, fastT + idx, false, m.prop);
          drawNamePill(m.x, m.y - 28, m.p.name, false, m.tag, 0.78);
          boxes.push({ player: m.p, x: m.x, y: m.y, r: 24 });
        });

        others.slice(6, 10).forEach((p, idx) => {
          const sx = W * 0.64 + idx * 22;
          const sy = H * 0.36 + idx * 32;
          drawSiraGecesiPerson(sx, sy, 0.85, fastT + idx, false);
          drawNamePill(sx, sy - 28, p.name, false, undefined, 0.76);
          boxes.push({ player: p, x: sx, y: sy, r: 22 });
        });

        // Çiğ Köfte Sinisi (Sağ alt köşede)
        const siniX = W * 0.68; const siniY = H * 0.66;
        const chefLeft = isMeOnCenterStage ? others[0] : (mePlayer || others[0]);
        const chefRight = isMeOnCenterStage ? others[1] : others[0];

        if (chefLeft) {
          drawCockroach3D(siniX - 28, siniY - 10, 0.86, fastT, "KNEAD", false, chefLeft.activeSabotage?.type);
          drawNamePill(siniX - 32, siniY - 50, chefLeft.name, chefLeft.id === myId, "🫓 ÇİĞ KÖFTE", 0.84);
          boxes.push({ player: chefLeft, x: siniX - 28, y: siniY - 10, r: 26 });
        }
        if (chefRight) {
          drawCockroach3D(siniX + 28, siniY - 10, 0.86, fastT + 1.5, "KNEAD", false, chefRight.activeSabotage?.type);
          drawNamePill(siniX + 32, siniY - 50, chefRight.name, chefRight.id === myId, "🫓 YOĞURUCU", 0.84);
          boxes.push({ player: chefRight, x: siniX + 28, y: siniY - 10, r: 26 });
        }

        ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.ellipse(siniX, siniY + 14, 48, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#7f1d1d"; ctx.beginPath(); ctx.ellipse(siniX, siniY + 12, 36, 10, 0, 0, Math.PI * 2); ctx.fill();

        // ŞARKI SÖYLE veya DARBUKA AL BASILDIĞINDA ÇİĞ KÖFTEDEN KALKIP PİSTİN ORTASINA GEÇERSİN!
        if (isMeOnCenterStage && mePlayer) {
          const stageX = W * 0.43;
          const stageY = H * 0.60;
          const propType = curSiraAct?.type === "SING" ? "MIC" : "DARBUKA";
          const roleLabel = curSiraAct?.type === "SING" ? "🎤 PİSTİN ORTASINDA SOLİST!" : "🥁 PİSTİN ORTASINDA DARBUKA!";
          drawSiraGecesiPerson(stageX, stageY, 1.15, fastT * 1.2, true, propType);
          drawNamePill(stageX, stageY - 40, mePlayer.name, true, roleLabel, 0.96);
        }

        const extraKofte = curSiraAct?.type === "KOFTE" ? 6 : speed >= 2 ? 4 : 2;
        for (let k = 0; k < extraKofte; k++) {
          const kx = siniX - 30 + k * 18;
          const ky = siniY - 20 - Math.abs(Math.sin(fastT * 0.7 + k)) * 105;
          ctx.font = "20px serif"; ctx.fillText("🫓", kx, ky);
        }
      }

      /* 4. MANIFEST KONSERİ (SAHNEYE KATILAN KİŞİ EN ÖN MERKEZE GEÇİP KIZLARLA KOREOGRAFİ YAPAR!) */
      if (curRoom === "manifest") {
        const isAlt = curState.musicMode === "alt";
        const beat = isAlt ? 9.5 : 7.0;

        const clubBg = ctx.createLinearGradient(0, 0, 0, H);
        clubBg.addColorStop(0, "#090214"); clubBg.addColorStop(0.5, "#1e0736"); clubBg.addColorStop(1, "#05010a");
        ctx.fillStyle = clubBg; ctx.fillRect(0, 0, W, H);

        for (let i = 0; i < 6; i++) {
          const beamX = W * 0.5 + Math.sin(t * 2.4 + i * 1.1) * (W * 0.48);
          const grad = ctx.createLinearGradient(W * 0.5, H * 0.14, beamX, H * 0.85);
          grad.addColorStop(0, i % 2 === 0 ? "rgba(236,72,153,0.5)" : "rgba(56,189,248,0.45)");
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.14); ctx.lineTo(beamX - 50, H * 0.85); ctx.lineTo(beamX + 50, H * 0.85); ctx.closePath(); ctx.fill();
        }

        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H * 0.17); ctx.stroke();
        const discoGrad = ctx.createRadialGradient(W * 0.5 - 4, H * 0.18, 2, W * 0.5, H * 0.19, 16);
        discoGrad.addColorStop(0, "#ffffff"); discoGrad.addColorStop(1, "#94a3b8");
        ctx.fillStyle = discoGrad; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.19, 15, 0, Math.PI * 2); ctx.fill();

        const stageGrad = ctx.createLinearGradient(0, H * 0.23, 0, H * 0.49);
        stageGrad.addColorStop(0, "#4c0519"); stageGrad.addColorStop(1, "#1e1b4b");
        ctx.fillStyle = stageGrad; ctx.fillRect(W * 0.04, H * 0.23, W * 0.92, H * 0.26);
        ctx.strokeStyle = "#f472b6"; ctx.lineWidth = 3; ctx.strokeRect(W * 0.04, H * 0.23, W * 0.92, H * 0.26);

        const moveNames = ["WAVE KOREOGRAFİ", "V-FORMASYON", "HAIR FLIP", "TRALALA DROP"];
        const activeMoveName = moveNames[Math.floor((t / 3.2) % 4)];
        ctx.fillStyle = "#f472b6"; ctx.font = "900 10px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✨ MANIFEST • TRALALA (" + activeMoveName + ") ✨", W * 0.5, H * 0.258);

        // 6 Manifest kızı V-formasyonunda iki yana açılır, en ön merkez pozisyonu sahneye katılan 1. kişiye bırakır!
        const stagePositions = [
          { x: W * 0.12, y: H * 0.34 },
          { x: W * 0.25, y: H * 0.36 },
          { x: W * 0.38, y: H * 0.37 },
          { x: W * 0.62, y: H * 0.37 },
          { x: W * 0.75, y: H * 0.36 },
          { x: W * 0.88, y: H * 0.34 },
        ];
        MANIFEST_MEMBERS.forEach((member, idx) => {
          const pos = stagePositions[idx];
          drawManifestChoreoDancer(pos.x, pos.y, t, idx, member, isAlt, false);
        });

        // SAHNEYE KATILAN 1. KİŞİ EN ÖN MERKEZE (BAŞA) GEÇİP KIZLARLA BİREBİR KOREOGRAFİ YAPAR!
        const vip = sorted[0];
        if (vip) {
          drawManifestChoreoDancer(
            W * 0.5,
            H * 0.42,
            t,
            2,
            { name: vip.name, hair: "#facc15", outfit: "#ec4899", top: "#ffffff", style: "pony" },
            isAlt,
            true
          );
          boxes.push({ player: vip, x: W * 0.5, y: H * 0.42, r: 32 });
        }

        // Alt Club Pistinde Dans Eden Diğer Seyirciler
        sorted.slice(1, 9).forEach((p, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const fx = W * 0.16 + col * (W * 0.22);
          const fy = H * 0.60 + row * (H * 0.12);
          drawClubFan3D(fx, fy, t * beat + idx * 0.7, idx + 1, p.activeSabotage?.type);
          drawSabotageOverlay(fx, fy, p.activeSabotage?.type, t);
          drawNamePill(fx, fy - 28, p.name, p.id === myId, undefined, 0.78);
          boxes.push({ player: p, x: fx, y: fy, r: 26 });
        });
      }

      hitBoxesRef.current = boxes;
      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    for (const box of hitBoxesRef.current) {
      if (Math.hypot(box.x - clickX, box.y - clickY) <= box.r) {
        e.stopPropagation();
        onSelectTarget(box.player);
        return;
      }
    }
  };

  return <canvas ref={canvasRef} onClick={handleCanvasClick} className="h-full w-full block cursor-pointer" />;
};

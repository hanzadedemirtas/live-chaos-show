import React, { useEffect, useRef } from "react";
import type { RoomId } from "../types";

interface YouTubeMusicBridgeProps {
  roomId: RoomId;
  musicMode: "default" | "alt";
  baglamaSpeed: number;
  muted: boolean;
  joined: boolean;
}

const TRACK_IDS: Record<string, string> = {
  dugun_default: "8lxQBCo-bGs",      // Lorke Lorke (Halay)
  dugun_alt: "Rnsj-Yi9VOo",          // Roman Havası
  siragecesi_default: "4ZgG5tHze4o", // Urfalıyam Ezelden (İlk açılışta çalan)
  siragecesi_alt: "310yTVKpd_A",     // Erik Dalı (Havayı Boz basınca)
  manifest_default: "0rW7Fbm4S7g",   // Manifest - Tralala
  manifest_alt: "0rW7Fbm4S7g",
};

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export const YouTubeMusicBridge: React.FC<YouTubeMusicBridgeProps> = ({
  roomId,
  musicMode,
  baglamaSpeed,
  muted,
  joined,
}) => {
  const playerRef = useRef<any>(null);
  const readyRef = useRef(false);
  const currentVideoIdRef = useRef<string>("");

  const targetVideoId = TRACK_IDS[roomId + "_" + musicMode] || "";

  useEffect(() => {
    if (!joined) return;

    const initPlayer = () => {
      if (playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player("yt-hidden-audio-player", {
        height: "1",
        width: "1",
        videoId: targetVideoId || "8lxQBCo-bGs",
        playerVars: { autoplay: 1, controls: 0, loop: 1, playsinline: 1 },
        events: {
          onReady: (e: any) => {
            readyRef.current = true;
            if (muted) e.target.mute();
            else e.target.unMute();
            if (targetVideoId) {
              currentVideoIdRef.current = targetVideoId;
              e.target.loadVideoById(targetVideoId);
            } else {
              e.target.pauseVideo();
            }
          },
        },
      });
    };

    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      window.onYouTubeIframeAPIReady = initPlayer;
      document.body.appendChild(tag);
    } else {
      initPlayer();
    }
  }, [joined]);

  useEffect(() => {
    const p = playerRef.current;
    if (!readyRef.current || !p) return;
    if (muted) p.mute();
    else p.unMute();

    if (!targetVideoId) {
      p.pauseVideo();
      currentVideoIdRef.current = "";
      return;
    }

    if (currentVideoIdRef.current !== targetVideoId) {
      currentVideoIdRef.current = targetVideoId;
      p.loadVideoById(targetVideoId);
    } else if (p.getPlayerState && p.getPlayerState() !== 1) {
      p.playVideo();
    }

    if (roomId === "siragecesi" && p.setPlaybackRate) {
      const rate = baglamaSpeed >= 2.6 ? 2 : baglamaSpeed >= 1.9 ? 1.5 : baglamaSpeed >= 1.5 ? 1.25 : 1;
      p.setPlaybackRate(rate);
    } else if (p.setPlaybackRate) {
      p.setPlaybackRate(1);
    }
  }, [targetVideoId, roomId, baglamaSpeed, muted, joined]);

  return (
    <div className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-1 w-1 opacity-0">
      <div id="yt-hidden-audio-player" />
    </div>
  );
};

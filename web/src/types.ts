export type RoomId = "dugun" | "cenaze" | "siragecesi" | "manifest";

export interface ActiveSabotage {
  type: string;
  by: string;
  expiresAt: number;
}

export interface PlayerState {
  id: string;
  name: string;
  roomId: RoomId;
  hype: number;
  coins: number;
  sabotageGiven: number;
  sabotageTaken: number;
  activeSabotage: ActiveSabotage | null;
  isBot?: boolean;
  avatarColor: string;
}

export interface ChatMessage {
  id: string;
  roomId: RoomId;
  sender: string;
  text: string;
  isSystem?: boolean;
  highlight?: boolean;
}

export interface RoomState {
  musicMode: "default" | "alt";
  baglamaSpeed: number;
  chestActive: boolean;
  chestId: string | null;
}

export interface SabotageOption {
  id: string;
  label: string;
  icon: string;
  desc: string;
}

export interface RoomMeta {
  id: RoomId;
  title: string;
  hostName: string;
  bannerText: string;
  ruleAlert: string;
  magicWord: string;
  defaultMusicLabel: string;
  altMusicLabel: string;
  hashtags: string;
  sabotages: SabotageOption[];
}

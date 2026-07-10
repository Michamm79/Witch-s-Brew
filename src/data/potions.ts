export type PotionId =
  | "healing"
  | "nightVision"
  | "courage"
  | "sleepy"
  | "loveCharm"
  | "swiftness"
  | "warmth"
  | "invisibility";

export interface PotionDef {
  id: PotionId;
  name: string;
  description: string;
  color: number;
  accent: number;
}

export const Potions: Record<PotionId, PotionDef> = {
  healing: {
    id: "healing",
    name: "Potion of Healing",
    description: "Mends scrapes and soothes aches.",
    color: 0xe85c6a,
    accent: 0xc23d4a,
  },
  nightVision: {
    id: "nightVision",
    name: "Night Vision Draught",
    description: "Lets you see clearly in the dark.",
    color: 0x8fd3e8,
    accent: 0x5aa8c2,
  },
  courage: {
    id: "courage",
    name: "Draught of Courage",
    description: "Warms the chest and steadies the hands.",
    color: 0xe0552f,
    accent: 0xb03c1f,
  },
  sleepy: {
    id: "sleepy",
    name: "Slumber Brew",
    description: "One sip and you'll be yawning.",
    color: 0x6a5a9c,
    accent: 0x473d6b,
  },
  loveCharm: {
    id: "loveCharm",
    name: "Love Charm Tonic",
    description: "Smells of honey and moonlight.",
    color: 0xe8779c,
    accent: 0xc2547a,
  },
  swiftness: {
    id: "swiftness",
    name: "Elixir of Swiftness",
    description: "Your feet barely touch the ground.",
    color: 0x6fbf73,
    accent: 0x4a934e,
  },
  warmth: {
    id: "warmth",
    name: "Warming Tonic",
    description: "Chases the winter chill away.",
    color: 0xf2a33c,
    accent: 0xd4791f,
  },
  invisibility: {
    id: "invisibility",
    name: "Vanishing Vapor",
    description: "Fades you from sight for a short while.",
    color: 0xc7c2d6,
    accent: 0x9a94ac,
  },
};

export const PotionList = Object.values(Potions);

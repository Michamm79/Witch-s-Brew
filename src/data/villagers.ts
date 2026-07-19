import type { PotionId } from "./potions";
import { TOWN_Y_OFFSET } from "./townMap";

export interface VillagerDef {
  id: string;
  name: string;
  hairColor: number;
  clothColor: number;
  x: number;
  y: number;
  orderPool: PotionId[]; // potions this villager might ask for, picked in order
}

export const Villagers: VillagerDef[] = [
  {
    id: "baker",
    name: "Old Tomas",
    hairColor: 0xc9c2b0,
    clothColor: 0x8a5a3c,
    x: 8,
    y: 6 + TOWN_Y_OFFSET,
    orderPool: ["warmth", "healing", "swiftness"],
  },
  {
    id: "smith",
    name: "Greta the Smith",
    hairColor: 0x4a3f33,
    clothColor: 0x4a4a52,
    x: 18,
    y: 9 + TOWN_Y_OFFSET,
    orderPool: ["courage", "swiftness", "healing"],
  },
  {
    id: "child",
    name: "Little Wren",
    hairColor: 0xd9a23c,
    clothColor: 0x6fa3c9,
    x: 12,
    y: 14 + TOWN_Y_OFFSET,
    orderPool: ["loveCharm", "sleepy", "nightVision"],
  },
  {
    id: "guard",
    name: "Night Watchman Bren",
    hairColor: 0x2a2733,
    clothColor: 0x3a4a5c,
    x: 22,
    y: 5 + TOWN_Y_OFFSET,
    orderPool: ["nightVision", "invisibility", "courage"],
  },
];

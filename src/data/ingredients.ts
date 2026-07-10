export type IngredientId =
  | "moonpetal"
  | "firecap"
  | "dewroot"
  | "batwing"
  | "honeycomb"
  | "nightshade"
  | "riverkelp"
  | "emberdust"
  | "frostberry"
  | "ravenfeather";

export interface IngredientDef {
  id: IngredientId;
  name: string;
  description: string;
  color: number;
  accent: number;
}

export const Ingredients: Record<IngredientId, IngredientDef> = {
  moonpetal: {
    id: "moonpetal",
    name: "Moon Petal",
    description: "A pale flower that opens only at night.",
    color: 0xd7cdf2,
    accent: 0xa494d9,
  },
  firecap: {
    id: "firecap",
    name: "Fire Cap",
    description: "A mushroom that's always warm to the touch.",
    color: 0xe0552f,
    accent: 0xb03c1f,
  },
  dewroot: {
    id: "dewroot",
    name: "Dew Root",
    description: "A root that stays wet no matter the weather.",
    color: 0x6fbf73,
    accent: 0x4a934e,
  },
  batwing: {
    id: "batwing",
    name: "Bat Wing",
    description: "Leathery and surprisingly soft.",
    color: 0x4a3f5c,
    accent: 0x2e263b,
  },
  honeycomb: {
    id: "honeycomb",
    name: "Honeycomb",
    description: "Sticky sweet, straight from the hive.",
    color: 0xe8b23c,
    accent: 0xc7911f,
  },
  nightshade: {
    id: "nightshade",
    name: "Nightshade Berry",
    description: "Pretty, and probably not meant to be eaten.",
    color: 0x3c2f5c,
    accent: 0x241c3a,
  },
  riverkelp: {
    id: "riverkelp",
    name: "River Kelp",
    description: "Pulled fresh from the town creek.",
    color: 0x2f8f7a,
    accent: 0x1f6a58,
  },
  emberdust: {
    id: "emberdust",
    name: "Ember Dust",
    description: "Fine ash that still glows faintly.",
    color: 0xf2a33c,
    accent: 0xd4791f,
  },
  frostberry: {
    id: "frostberry",
    name: "Frostberry",
    description: "Always cold, even in summer.",
    color: 0x8fd3e8,
    accent: 0x5aa8c2,
  },
  ravenfeather: {
    id: "ravenfeather",
    name: "Raven Feather",
    description: "Dropped from the tower rookery.",
    color: 0x2a2733,
    accent: 0x151319,
  },
};

export const IngredientList = Object.values(Ingredients);

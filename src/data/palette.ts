// Shared limited pixel-art palette, inspired by the witch's own colors
// (deep indigo hat, lavender hair, teal accent) and warm cobblestone tones.
export const Palette = {
  // Witch
  hatBlack: 0x1c1730,
  hatShadow: 0x120e22,
  hatBand: 0x2fb9c4,
  hair: 0xc9a8e8,
  hairShadow: 0x9a7bc0,
  skin: 0xf4d9c6,
  skinShadow: 0xe0b8a0,
  robe: 0x2a2340,
  robeShadow: 0x1a1530,
  robeAccent: 0x4b3f73,
  eyeWhite: 0xffffff,
  eyeIris: 0x3a2f52,

  // Town
  cobbleBase: 0x8c8478,
  cobbleDark: 0x746c60,
  cobbleLight: 0x9a9488,
  cobbleGrout: 0x5f584d,
  grass: 0x4c7a3f,
  grassDark: 0x3c6231,
  houseWall: 0xd8c39c,
  houseWallShadow: 0xb8a37c,
  houseRoof: 0x8a3b30,
  houseRoofDark: 0x6e2c23,
  houseDoor: 0x4a3320,
  houseWindow: 0x6fb7c9,
  wellStone: 0x9a9488,

  // UI
  parchment: 0xead9b6,
  parchmentDark: 0xc9b287,
  ink: 0x2a2030,
  gold: 0xd4a72c,
  danger: 0xb4302c,
  success: 0x4a8f4a,

  // FX
  explosionCore: 0xffe066,
  explosionMid: 0xff8c3c,
  explosionEdge: 0x8c2e2e,
  smoke: 0x4a4458,
} as const;

export const TILE = 16;
export const SCALE = 3; // display scale for the pixel-art look

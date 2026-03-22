/** Logical game size (Phaser world). */
export const GAME_WIDTH = 960
export const GAME_HEIGHT = 540

/** Desk (top) and idle chair (bottom) per slot — maps to API agents by index (max 3). */
export const AGENT_SLOTS = [
  {
    deskPos: { x: 180, y: 130 },
    idlePos: { x: 180, y: 430 },
    placeholderColor: 0xe84142,
  },
  {
    deskPos: { x: 480, y: 130 },
    idlePos: { x: 480, y: 430 },
    placeholderColor: 0x00ff88,
  },
  {
    deskPos: { x: 780, y: 130 },
    idlePos: { x: 780, y: 430 },
    placeholderColor: 0xf5a623,
  },
] as const

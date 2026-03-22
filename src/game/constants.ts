/** Logical game size (Phaser world). */
export const GAME_WIDTH = 960
export const GAME_HEIGHT = 540

/** Pixel size for chunky “pixel art” drawing helpers */
export const PX = 4

/**
 * Por agente: escritorio (trabajo) y sofá (descanso / done).
 * Los agentes del API se asignan por orden al slot 0..2.
 */
export const AGENT_SLOTS = [
  {
    deskPos: { x: 200, y: 200 },
    sofaPos: { x: 200, y: 400 },
    placeholderColor: 0xe84142,
  },
  {
    deskPos: { x: 480, y: 200 },
    sofaPos: { x: 480, y: 400 },
    placeholderColor: 0x00ff88,
  },
  {
    deskPos: { x: 760, y: 200 },
    sofaPos: { x: 760, y: 400 },
    placeholderColor: 0xf5a623,
  },
] as const

/** Zona global del tablero (para dibujar escritorio y sofá) */
export const BOARD = {
  deskZone: { x: 48, y: 120, w: GAME_WIDTH - 96, h: 140 },
  sofaZone: { x: 48, y: 320, w: GAME_WIDTH - 96, h: 120 },
} as const

export type AgentSpriteConfig = {
  /** Texto bajo el sprite (nombre del agente) */
  label: string
  deskPos: { x: number; y: number }
  sofaPos: { x: number; y: number }
  color: number
}

import type { Agent, AgentStateUpdateEvent } from '@/types'
import { AgentSprite } from '@/game/AgentSprite'
import { socketStateToTarget } from '@/game/agentStateParse'
import { AGENT_SLOTS, BOARD, GAME_HEIGHT, GAME_WIDTH } from '@/game/constants'

const SCENE_KEY = 'OfficeScene'

export default class OfficeScene extends Phaser.Scene {
  static readonly key = SCENE_KEY

  private readonly agentById = new Map<string, AgentSprite>()

  constructor() {
    super({ key: SCENE_KEY })
  }

  preload(): void {
    // Cargar aquí sprites pixel cuando existan en public/assets/
  }

  create(): void {
    this.drawPixelArtOffice()
  }

  setAgents(agents: Agent[]): void {
    this.clearAgents()
    const slice = agents.slice(0, AGENT_SLOTS.length)
    for (let i = 0; i < slice.length; i++) {
      const agent = slice[i]
      const slot = AGENT_SLOTS[i]
      const sprite = new AgentSprite(this, slot.sofaPos.x, slot.sofaPos.y, {
        label: agent.name,
        deskPos: slot.deskPos,
        sofaPos: slot.sofaPos,
        color: slot.placeholderColor,
      })
      this.add.existing(sprite)
      this.agentById.set(agent.id, sprite)
    }
  }

  handleAgentStateUpdate(event: AgentStateUpdateEvent): void {
    const sprite = this.agentById.get(event.agentId)
    if (!sprite) return
    const target = socketStateToTarget(event.state)
    if (target === null) return
    sprite.goToPlace(target)
  }

  private clearAgents(): void {
    for (const s of this.agentById.values()) {
      s.destroy()
    }
    this.agentById.clear()
  }

  /** Escenario pixel art: suelo, zona escritorio, zona sofá. */
  private drawPixelArtOffice(): void {
    const g = this.add.graphics()
    g.setDepth(0)

    // Suelo (baldosas 8×8)
    const tile = 8
    for (let y = 0; y < GAME_HEIGHT; y += tile) {
      for (let x = 0; x < GAME_WIDTH; x += tile) {
        const alt = ((x / tile + y / tile) & 1) === 0
        g.fillStyle(alt ? 0x15152a : 0x12121a, 1)
        g.fillRect(x, y, tile, tile)
      }
    }

    const { deskZone, sofaZone } = BOARD

    // Alfombra bajo escritorio
    g.fillStyle(0x2a2520, 1)
    g.fillRoundedRect(
      deskZone.x - 8,
      deskZone.y - 8,
      deskZone.w + 16,
      deskZone.h + 16,
      8,
    )

    // Mesa escritorio (pixel blocks)
    this.drawPixelDesk(g, deskZone.x + deskZone.w * 0.5 - 120, deskZone.y + 40)

    // Zona sofá
    g.fillStyle(0x221a2a, 0.9)
    g.fillRoundedRect(
      sofaZone.x - 8,
      sofaZone.y - 8,
      sofaZone.w + 16,
      sofaZone.h + 16,
      8,
    )
    this.drawPixelSofa(g, sofaZone.x + sofaZone.w * 0.5 - 100, sofaZone.y + 36)

    this.add
      .text(deskZone.x + 12, deskZone.y + 8, 'ESCRITORIO', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#6a6a8a',
      })
      .setDepth(2)

    this.add
      .text(sofaZone.x + 12, sofaZone.y + 8, 'SOFÁ', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#6a6a8a',
      })
      .setDepth(2)

    this.add
      .text(GAME_WIDTH / 2, 20, 'oficina pixel', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#4a4a6a',
      })
      .setOrigin(0.5)
      .setDepth(2)
  }

  /** Mesa simple en bloques (vista superior / frontal simple). */
  private drawPixelDesk(g: Phaser.GameObjects.Graphics, cx: number, cy: number): void {
    const b = (x: number, y: number, w: number, h: number, c: number) => {
      g.fillStyle(c, 1)
      g.fillRect(cx + x, cy + y, w, h)
    }
    // Tablero
    b(-80, -20, 160, 12, 0x4a3728)
    b(-84, -8, 168, 8, 0x3d2e22)
    // Patas
    b(-72, 0, 10, 28, 0x2a2018)
    b(62, 0, 10, 28, 0x2a2018)
    // Monitor bloques
    b(-24, -48, 48, 36, 0x1a1a24)
    b(-20, -44, 40, 24, 0x2e6aa8)
  }

  /** Sofá visto de frente (bloques). */
  private drawPixelSofa(g: Phaser.GameObjects.Graphics, cx: number, cy: number): void {
    const b = (x: number, y: number, w: number, h: number, c: number) => {
      g.fillStyle(c, 1)
      g.fillRect(cx + x, cy + y, w, h)
    }
    b(-96, -8, 192, 28, 0x4a2a3a)
    b(-88, -36, 176, 32, 0x5a3545)
    b(-80, -28, 52, 22, 0x6a4560)
    b(-12, -28, 52, 22, 0x6a4560)
    b(56, -28, 52, 22, 0x6a4560)
  }
}

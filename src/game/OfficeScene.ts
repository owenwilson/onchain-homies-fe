import type { Agent, WsEvent } from '@/types'
import { AgentSprite } from '@/game/AgentSprite'
import { AGENT_SLOTS, GAME_HEIGHT, GAME_WIDTH } from '@/game/constants'

const SCENE_KEY = 'OfficeScene'

export default class OfficeScene extends Phaser.Scene {
  static readonly key = SCENE_KEY

  private readonly agentByName = new Map<string, AgentSprite>()

  constructor() {
    super({ key: SCENE_KEY })
  }

  /**
   * When real assets exist, load spritesheets / tilemap here.
   * Placeholders need no binary assets.
   */
  preload(): void {
    // Example (uncomment when files exist under public/assets/):
    // this.load.image('office_tileset', '/assets/office_tileset.png')
    // this.load.tilemapTiledJSON('office_map', '/assets/office_map.json')
  }

  create(): void {
    this.drawOfficeBackdrop()
  }

  /** Replace agents when the API list changes (same order → slot index). */
  setAgents(agents: Agent[]): void {
    this.clearAgents()
    const slice = agents.slice(0, AGENT_SLOTS.length)
    for (let i = 0; i < slice.length; i++) {
      const agent = slice[i]
      const slot = AGENT_SLOTS[i]
      const sprite = new AgentSprite(this, slot.idlePos.x, slot.idlePos.y, {
        name: agent.name,
        deskPos: slot.deskPos,
        idlePos: slot.idlePos,
        color: slot.placeholderColor,
      })
      this.add.existing(sprite)
      this.agentByName.set(agent.name, sprite)
    }
  }

  handleAgentEvent(event: WsEvent): void {
    const sprite = this.agentByName.get(event.agent)
    if (!sprite) return
    if (event.event === 'start-work') {
      sprite.onStartWork(event.payload.task)
    } else {
      sprite.onFinishWork(event.data)
    }
  }

  private clearAgents(): void {
    for (const s of this.agentByName.values()) {
      s.destroy()
    }
    this.agentByName.clear()
  }

  private drawOfficeBackdrop(): void {
    const g = this.add.graphics()
    g.fillStyle(0x12121a, 1)
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
    g.lineStyle(1, 0x1e1e2e, 1)
    for (let x = 0; x <= GAME_WIDTH; x += 48) {
      g.lineBetween(x, 0, x, GAME_HEIGHT)
    }
    for (let y = 0; y <= GAME_HEIGHT; y += 48) {
      g.lineBetween(0, y, GAME_WIDTH, y)
    }
    g.setDepth(0)

    // Desk row hint
    g.fillStyle(0x1e1e2e, 0.85)
    g.fillRoundedRect(40, 88, GAME_WIDTH - 80, 56, 6)
    g.fillRoundedRect(40, 388, GAME_WIDTH - 80, 56, 6)

    this.add
      .text(GAME_WIDTH / 2, 24, 'office', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#4a4a6a',
      })
      .setOrigin(0.5)
      .setDepth(1)
  }
}

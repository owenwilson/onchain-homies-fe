import type { AgentState, FinishWorkEvent } from '@/types'
import { playCoinBurst } from '@/game/CoinParticles'

type FinishPayload = FinishWorkEvent['data']

export type AgentSpriteConfig = {
  name: string
  deskPos: { x: number; y: number }
  idlePos: { x: number; y: number }
  color: number
}

/**
 * Placeholder “pixel” agent: colored rect + tweens until real spritesheets load in preload.
 */
export class AgentSprite extends Phaser.GameObjects.Container {
  private machineState: AgentState = 'idle'
  private readonly cfg: AgentSpriteConfig
  private readonly avatar: Phaser.GameObjects.Rectangle
  private motionTween?: Phaser.Tweens.Tween
  private ambientTween?: Phaser.Tweens.Tween
  private pendingFinish: FinishPayload | null = null
  private celebrateTimer?: Phaser.Time.TimerEvent

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    cfg: AgentSpriteConfig,
  ) {
    super(scene, x, y)
    this.cfg = cfg
    this.setDepth(10)

    this.avatar = scene.add.rectangle(0, -8, 44, 52, cfg.color, 1)
    this.avatar.setStrokeStyle(2, 0xffffff, 0.25)
    this.avatar.setOrigin(0.5, 0.5)
    this.add(this.avatar)

    const label = scene.add
      .text(0, 32, cfg.name, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#c8c8e8',
      })
      .setOrigin(0.5)
    this.add(label)

    this.startIdleAmbient()
  }

  getState(): AgentState {
    return this.machineState
  }

  destroy(fromScene?: boolean): void {
    this.killMotionAndAmbient()
    this.celebrateTimer?.remove(false)
    super.destroy(fromScene)
  }

  onStartWork(task: string): void {
    void task
    if (this.machineState !== 'idle') return
    this.enterMachineState('walking')
    this.killMotionAndAmbient()
    this.motionTween = this.scene.tweens.add({
      targets: this,
      x: this.cfg.deskPos.x,
      y: this.cfg.deskPos.y,
      duration: 900,
      ease: 'Sine.easeInOut',
      onComplete: () => this.onArrivedAtDesk(),
    })
  }

  onFinishWork(data: FinishPayload): void {
    if (this.machineState === 'working') {
      this.beginCelebrating(data)
      return
    }
    if (this.machineState === 'walking') {
      this.pendingFinish = data
    }
  }

  private onArrivedAtDesk(): void {
    this.motionTween = undefined
    if (this.pendingFinish) {
      const data = this.pendingFinish
      this.pendingFinish = null
      this.beginCelebrating(data)
      return
    }
    this.enterMachineState('working')
    this.startWorkingAmbient()
  }

  private beginCelebrating(data: FinishPayload): void {
    void data
    this.pendingFinish = null
    this.motionTween?.stop()
    this.motionTween = undefined
    this.killAmbientOnly()
    this.enterMachineState('celebrating')
    playCoinBurst(this.scene, this.x, this.y - 24)

    this.motionTween = this.scene.tweens.add({
      targets: this,
      y: this.y - 22,
      duration: 180,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeOut',
    })

    this.celebrateTimer?.remove(false)
    this.celebrateTimer = this.scene.time.delayedCall(3000, () => {
      this.celebrateTimer = undefined
      this.walkHome()
    })
  }

  private walkHome(): void {
    this.enterMachineState('walking_home')
    this.killMotionAndAmbient()
    this.motionTween = this.scene.tweens.add({
      targets: this,
      x: this.cfg.idlePos.x,
      y: this.cfg.idlePos.y,
      duration: 900,
      ease: 'Sine.easeInOut',
      onComplete: () => this.onArrivedHome(),
    })
  }

  private onArrivedHome(): void {
    this.motionTween = undefined
    this.enterMachineState('idle')
    this.startIdleAmbient()
  }

  private enterMachineState(s: AgentState): void {
    this.machineState = s
  }

  private killMotionAndAmbient(): void {
    this.motionTween?.stop()
    this.motionTween = undefined
    this.killAmbientOnly()
  }

  private killAmbientOnly(): void {
    this.ambientTween?.stop()
    this.ambientTween = undefined
    this.avatar.setScale(1)
    this.avatar.setAlpha(1)
  }

  private startIdleAmbient(): void {
    this.killAmbientOnly()
    this.ambientTween = this.scene.tweens.add({
      targets: this.avatar,
      scaleY: 1.06,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  private startWorkingAmbient(): void {
    this.killAmbientOnly()
    this.ambientTween = this.scene.tweens.add({
      targets: this.avatar,
      scaleX: 1.07,
      duration: 180,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }
}

import type { AgentPose } from '@/types'
import type { AgentSpriteConfig } from '@/game/constants'

/**
 * Agente placeholder estilo pixel (rect + tweens). Se mueve entre escritorio y sofá.
 */
export class AgentSprite extends Phaser.GameObjects.Container {
  private pose: AgentPose = 'at_sofa'
  private readonly cfg: AgentSpriteConfig
  private readonly avatar: Phaser.GameObjects.Rectangle
  private motionTween?: Phaser.Tweens.Tween
  private ambientTween?: Phaser.Tweens.Tween

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    cfg: AgentSpriteConfig,
  ) {
    super(scene, x, y)
    this.cfg = cfg
    this.setDepth(20)

    this.avatar = scene.add.rectangle(0, -10, 40, 48, cfg.color, 1)
    this.avatar.setStrokeStyle(2, 0xffffff, 0.35)
    this.avatar.setOrigin(0.5, 0.5)
    this.add(this.avatar)

    const label = scene.add
      .text(0, 34, cfg.label, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#c8c8e8',
      })
      .setOrigin(0.5)
    this.add(label)

    this.startSofaAmbient()
  }

  getPose(): AgentPose {
    return this.pose
  }

  destroy(fromScene?: boolean): void {
    this.killMotionAndAmbient()
    super.destroy(fromScene)
  }

  /** Mueve al escritorio o al sofá con tween. */
  goToPlace(target: 'desk' | 'sofa'): void {
    const dest =
      target === 'desk' ? this.cfg.deskPos : this.cfg.sofaPos
    const nextPose: AgentPose =
      target === 'desk' ? 'at_desk' : 'at_sofa'

    if (
      this.pose === nextPose &&
      Math.abs(this.x - dest.x) < 2 &&
      Math.abs(this.y - dest.y) < 2
    ) {
      return
    }

    this.pose = 'moving'
    this.killMotionAndAmbient()

    this.motionTween = this.scene.tweens.add({
      targets: this,
      x: dest.x,
      y: dest.y,
      duration: 700,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.motionTween = undefined
        this.pose = nextPose
        if (nextPose === 'at_desk') {
          this.startDeskAmbient()
        } else {
          this.startSofaAmbient()
        }
      },
    })
  }

  private killMotionAndAmbient(): void {
    this.motionTween?.stop()
    this.motionTween = undefined
    this.ambientTween?.stop()
    this.ambientTween = undefined
    this.avatar.setScale(1)
    this.avatar.setAlpha(1)
  }

  private startSofaAmbient(): void {
    this.killMotionAndAmbient()
    this.ambientTween = this.scene.tweens.add({
      targets: this.avatar,
      scaleY: 1.05,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  private startDeskAmbient(): void {
    this.killMotionAndAmbient()
    this.ambientTween = this.scene.tweens.add({
      targets: this.avatar,
      scaleX: 1.06,
      duration: 200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }
}

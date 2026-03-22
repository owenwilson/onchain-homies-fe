const TEXTURE_KEY = 'particle-coin'

function ensureCoinTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURE_KEY)) return
  const gfx = new Phaser.GameObjects.Graphics(scene)
  gfx.fillStyle(0xf5a623, 1)
  gfx.fillCircle(5, 5, 5)
  gfx.fillStyle(0x00ff88, 0.9)
  gfx.fillCircle(12, 4, 3)
  gfx.generateTexture(TEXTURE_KEY, 16, 10)
  gfx.destroy()
}

/** Short coin / confetti burst at world position (celebrating). */
export function playCoinBurst(
  scene: Phaser.Scene,
  worldX: number,
  worldY: number,
): void {
  ensureCoinTexture(scene)
  const emitter = scene.add.particles(worldX, worldY, TEXTURE_KEY, {
    speed: { min: 80, max: 220 },
    angle: { min: 200, max: 340 },
    scale: { start: 0.9, end: 0 },
    alpha: { start: 1, end: 0 },
    lifespan: 700,
    gravityY: 380,
    emitting: false,
    blendMode: Phaser.BlendModes.ADD,
  })
  emitter.setDepth(100)
  emitter.explode(28)
  scene.time.delayedCall(900, () => {
    emitter.stop()
    emitter.destroy()
  })
}

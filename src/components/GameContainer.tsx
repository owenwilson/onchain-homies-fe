import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react'
import Phaser from 'phaser'
import type { Agent, SceneSocketEvent } from '@/types'
import OfficeScene from '@/game/OfficeScene'
import { GAME_HEIGHT, GAME_WIDTH } from '@/game/constants'

export type GameContainerHandle = {
  dispatchToScene: (event: SceneSocketEvent) => void
}

type Props = {
  agents: Agent[]
}

const GameContainer = forwardRef<GameContainerHandle, Props>(
  function GameContainer({ agents }, ref) {
    const mountRef = useRef<HTMLDivElement>(null)
    const gameRef = useRef<Phaser.Game | null>(null)
    const agentsRef = useRef(agents)

    useLayoutEffect(() => {
      agentsRef.current = agents
    })

    useImperativeHandle(ref, () => ({
      dispatchToScene: (event: SceneSocketEvent) => {
        const game = gameRef.current
        if (!game) return
        const scene = game.scene.getScene(OfficeScene.key) as
          | OfficeScene
          | undefined
        if (event.type === 'agent-state-update') {
          scene?.handleAgentStateUpdate(event)
        }
      },
    }))

    useEffect(() => {
      const el = mountRef.current
      if (!el) return

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: el,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        backgroundColor: '#0a0a0f',
        scene: [OfficeScene],
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        banner: false,
      })
      gameRef.current = game

      const sync = () => {
        const scene = game.scene.getScene(OfficeScene.key) as
          | OfficeScene
          | undefined
        if (scene?.scene.isActive()) {
          scene.setAgents(agentsRef.current)
        }
      }
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(sync)
      })

      return () => {
        cancelAnimationFrame(id)
        game.destroy(true)
        gameRef.current = null
      }
    }, [])

    useEffect(() => {
      const game = gameRef.current
      if (!game) return
      const scene = game.scene.getScene(OfficeScene.key) as
        | OfficeScene
        | undefined
      scene?.setAgents(agents)
    }, [agents])

    return (
      <div
        ref={mountRef}
        className="w-full min-h-[280px] aspect-video rounded-lg border border-forge-border overflow-hidden bg-forge-surface"
      />
    )
  },
)

export default GameContainer

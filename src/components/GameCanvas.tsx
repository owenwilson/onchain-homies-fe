import type { FC } from 'react'
import type { Agent, AgentStatus, AgentSpecialty } from '@/types'

interface GameCanvasProps {
  agents: Agent[]
  selectedAgentId: string | null
  onSelectAgent: (agentId: string) => void
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function truncateAddress(addr: string): string {
  if (addr.length < 12) return addr
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`
}

const SPECIALTY_GLYPHS: Record<AgentSpecialty, string> = {
  frontend: '◈',
  backend:  '◉',
  devops:   '◎',
}

type StatusCfg = { label: string; textClass: string; ledClass: string }

const STATUS_CFG: Record<AgentStatus, StatusCfg> = {
  idle:    { label: 'IDLE',    textClass: 'text-forge-muted',  ledClass: 'bg-forge-muted'  },
  working: { label: 'WORKING', textClass: 'text-forge-amber',  ledClass: 'bg-forge-amber'  },
  done:    { label: 'DONE',    textClass: 'text-forge-green',  ledClass: 'bg-forge-green'  },
  error:   { label: 'ERROR',   textClass: 'text-red-400',      ledClass: 'bg-red-400'      },
}

// ── Avatares SVG por especialidad ──────────────────────────────────────────────

const FrontendAvatar: FC<{ working: boolean }> = ({ working }) => {
  const stroke = working ? '#f5a623' : '#e84142'
  const fill   = working ? '#f5a62320' : '#e8414220'
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14" aria-hidden="true">
      <polygon points="30,4 56,18 56,42 30,56 4,42 4,18"
        fill="none" stroke={stroke} strokeWidth="1.5"
        className={working ? 'animate-pulse' : ''} />
      <polygon points="30,14 46,23 46,37 30,46 14,37 14,23"
        fill={fill} stroke={stroke} strokeWidth="1" />
      <circle cx="30" cy="30" r="4" fill={stroke} />
    </svg>
  )
}

const BackendAvatar: FC<{ working: boolean }> = ({ working }) => {
  const stroke = working ? '#f5a623' : '#00ff88'
  const fill   = working ? '#f5a62320' : '#00ff8820'
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14" aria-hidden="true">
      <rect x="8" y="8" width="44" height="44" rx="4"
        fill="none" stroke={stroke} strokeWidth="1.5"
        className={working ? 'animate-pulse' : ''} />
      <rect x="18" y="18" width="24" height="24" rx="2"
        fill={fill} stroke={stroke} strokeWidth="1" />
      <line x1="30" y1="18" x2="30" y2="42" stroke={stroke} strokeWidth="1" />
      <line x1="18" y1="30" x2="42" y2="30" stroke={stroke} strokeWidth="1" />
    </svg>
  )
}

const DevOpsAvatar: FC<{ working: boolean }> = ({ working }) => {
  const stroke = working ? '#f5a623' : '#c8c8e8'
  const fill   = working ? '#f5a62320' : '#c8c8e820'
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14" aria-hidden="true">
      <circle cx="30" cy="30" r="24"
        fill="none" stroke={stroke} strokeWidth="1.5"
        className={working ? 'animate-pulse' : ''} />
      <circle cx="30" cy="30" r="14"
        fill={fill} stroke={stroke} strokeWidth="1" />
      <circle cx="30" cy="30" r="4" fill={stroke} />
    </svg>
  )
}

const AVATAR_MAP: Record<AgentSpecialty, FC<{ working: boolean }>> = {
  frontend: FrontendAvatar,
  backend:  BackendAvatar,
  devops:   DevOpsAvatar,
}

// ── ScanLine animada ───────────────────────────────────────────────────────────

const ScanLine: FC = () => (
  <>
    <style>{`
      @keyframes af-scan {
        from { top: -1px; }
        to   { top: 100%; }
      }
      .af-scanline {
        position: absolute; left: 0; right: 0; height: 1px;
        background: linear-gradient(to right, transparent, #f5a623, transparent);
        opacity: 0.7;
        animation: af-scan 1.5s linear infinite;
      }
    `}</style>
    <div className="af-scanline" />
  </>
)

// ── AgentCard ──────────────────────────────────────────────────────────────────

interface AgentCardProps {
  agent: Agent
  isSelected: boolean
  onSelect: () => void
}

const AgentCard: FC<AgentCardProps> = ({ agent, isSelected, onSelect }) => {
  const cfg       = STATUS_CFG[agent.status]
  const isWorking = agent.status === 'working'
  const Avatar    = AVATAR_MAP[agent.specialty]

  const borderClass = (() => {
    if (isWorking)                    return 'border-forge-amber shadow-[0_0_12px_#f5a62333]'
    if (agent.status === 'error')     return 'border-red-500'
    if (agent.status === 'done')      return 'border-forge-green shadow-[0_0_12px_#00ff8825]'
    if (isSelected)                   return 'border-forge-accent shadow-[0_0_16px_#e8414225]'
    return 'border-forge-border hover:border-forge-muted'
  })()

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={isWorking}
      className={[
        'relative w-full text-left rounded-lg border p-4 transition-all duration-300',
        'bg-forge-surface font-mono cursor-pointer',
        'disabled:cursor-not-allowed',
        borderClass,
      ].join(' ')}
    >
      {/* Scan line cuando trabaja */}
      <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
        {isWorking && <ScanLine />}
      </div>

      {/* Header: glifo + nombre + LED status */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-forge-muted text-base select-none">
            {SPECIALTY_GLYPHS[agent.specialty]}
          </span>
          <span className="text-forge-text text-sm font-bold tracking-widest uppercase">
            {agent.name}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={[
            'w-1.5 h-1.5 rounded-full',
            cfg.ledClass,
            isWorking ? 'animate-pulse' : '',
          ].join(' ')} />
          <span className={`text-[10px] tracking-widest ${cfg.textClass}`}>
            {cfg.label}
          </span>
        </div>
      </div>

      {/* Avatar */}
      <div className="flex justify-center my-3">
        <Avatar working={isWorking} />
      </div>

      {/* Wallet truncada */}
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-forge-muted text-[10px]">⬡</span>
        <span className="text-forge-muted text-[11px] tracking-wider">
          {truncateAddress(agent.walletAddress)}
        </span>
      </div>

      {/* Skill badge */}
      <div className="mt-2">
        <span className={[
          'inline-block text-[10px] tracking-widest px-2 py-0.5 rounded border',
          isWorking
            ? 'border-forge-amber text-forge-amber bg-forge-amber/10'
            : 'border-forge-border text-forge-muted',
        ].join(' ')}>
          {agent.skill}
        </span>
      </div>
    </button>
  )
}

// ── GameCanvas ─────────────────────────────────────────────────────────────────

const GameCanvas: FC<GameCanvasProps> = ({ agents, selectedAgentId, onSelectAgent }) => {
  const workingCount = agents.filter((a) => a.status === 'working').length

  return (
    <div className="w-full">
      {/* Título de sección */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-forge-accent font-mono text-xs tracking-widest uppercase">
          ◈ Active Agents
        </span>
        <div className="flex-1 h-px bg-forge-border" />
        <span className="text-forge-muted font-mono text-[10px]">
          {workingCount > 0 ? `${workingCount} working` : `${agents.length} agents`}
        </span>
      </div>

      {agents.length === 0 ? (
        <div className="border border-dashed border-forge-border rounded-lg py-12 text-center">
          <p className="text-forge-muted font-mono text-xs tracking-widest animate-pulse">
            connecting to agent network…
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              isSelected={selectedAgentId === agent.id}
              onSelect={() => onSelectAgent(agent.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default GameCanvas

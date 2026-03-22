import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type { AgentStateUpdateEvent } from '@/types'
import { API_BASE_URL } from '@/lib/config'

function parseAgentStateUpdate(raw: unknown): AgentStateUpdateEvent | null {
  if (raw === null || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (typeof o.agentId !== 'string' || typeof o.state !== 'string') {
    return null
  }
  let details: AgentStateUpdateEvent['details']
  if (o.details !== undefined) {
    if (o.details === null || typeof o.details !== 'object') return null
    const d = o.details as Record<string, unknown>
    details = {}
    if (typeof d.task === 'string') details.task = d.task
  }
  const ev: AgentStateUpdateEvent = {
    type: 'agent-state-update',
    agentId: o.agentId,
    state: o.state,
    details,
  }
  if (typeof o.timestamp === 'number') ev.timestamp = o.timestamp
  return ev
}

export function useSocket(onEvent: (event: AgentStateUpdateEvent) => void) {
  const [connected, setConnected] = useState(false)
  const [socketError, setSocketError] = useState<string | null>(null)
  const onEventRef = useRef(onEvent)

  useLayoutEffect(() => {
    onEventRef.current = onEvent
  })

  useEffect(() => {
    const socket: Socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    })

    const handleConnect = () => {
      setConnected(true)
      setSocketError(null)
    }
    const handleDisconnect = () => {
      setConnected(false)
    }
    const handleConnectError = (err: Error) => {
      setSocketError(err.message)
    }

    const handleAgentStateUpdate = (raw: unknown) => {
      const ev = parseAgentStateUpdate(raw)
      if (ev) onEventRef.current(ev)
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('agent-state-update', handleAgentStateUpdate)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('agent-state-update', handleAgentStateUpdate)
      socket.close()
    }
  }, [])

  return { connected, socketError }
}

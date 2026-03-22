import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type { FinishWorkEvent, StartWorkEvent, WsEvent } from '@/types'
import { API_BASE_URL } from '@/lib/config'

function isStartWork(raw: unknown): raw is StartWorkEvent {
  if (raw === null || typeof raw !== 'object') return false
  const o = raw as Record<string, unknown>
  return (
    o.event === 'start-work' &&
    typeof o.agent === 'string' &&
    o.payload !== null &&
    typeof o.payload === 'object' &&
    typeof (o.payload as { task?: unknown }).task === 'string'
  )
}

function isFinishWork(raw: unknown): raw is FinishWorkEvent {
  if (raw === null || typeof raw !== 'object') return false
  const o = raw as Record<string, unknown>
  if (o.event !== 'finish-work' || typeof o.agent !== 'string') return false
  const d = o.data
  if (d === null || typeof d !== 'object') return false
  const data = d as Record<string, unknown>
  return (
    typeof data.result === 'string' &&
    typeof data.work === 'string' &&
    typeof data.profit === 'number'
  )
}

function normalizeWsEvent(raw: unknown): WsEvent | null {
  if (isStartWork(raw)) return raw
  if (isFinishWork(raw)) return raw
  return null
}

export function useSocket(onEvent: (event: WsEvent) => void) {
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

    const forward = (raw: unknown) => {
      const ev = normalizeWsEvent(raw)
      if (ev) onEventRef.current(ev)
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('start-work', forward)
    socket.on('finish-work', forward)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('start-work', forward)
      socket.off('finish-work', forward)
      socket.close()
    }
  }, [])

  return { connected, socketError }
}

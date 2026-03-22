import type { ChangeEvent, FormEvent } from 'react'
import { useState } from 'react'
import type { Agent, TaskData } from '@/types'
import { readFileAsText } from '@/lib/readFileAsText'

type Props = {
  agents: Agent[]
  loading: boolean
  loadError: string | null
  submitting: boolean
  submitError: string | null
  onSubmit: (agentId: string, data: TaskData) => Promise<void>
  onClearSubmitError: () => void
}

export default function TaskForm({
  agents,
  loading,
  loadError,
  submitting,
  submitError,
  onSubmit,
  onClearSubmitError,
}: Props) {
  const [agentId, setAgentId] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [readError, setReadError] = useState<string | null>(null)

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    onClearSubmitError()
    setReadError(null)
    const f = e.target.files?.[0] ?? null
    setFile(f)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    onClearSubmitError()
    setReadError(null)
    if (!agentId || !file) return
    let text: string
    try {
      text = await readFileAsText(file)
    } catch (err) {
      setReadError(err instanceof Error ? err.message : 'Error al leer archivo')
      return
    }
    const data: TaskData = { text }
    await onSubmit(agentId, data)
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-lg border border-forge-border bg-forge-surface p-4 space-y-4 font-mono text-sm"
    >
      <h2 className="text-forge-muted text-xs tracking-widest uppercase">
        Deploy task
      </h2>

      {loadError && (
        <p className="text-forge-accent text-xs">{loadError}</p>
      )}

      <label className="block space-y-1">
        <span className="text-forge-muted text-[11px] tracking-wider">
          Agente
        </span>
        <select
          value={agentId}
          onChange={(e) => {
            onClearSubmitError()
            setAgentId(e.target.value)
          }}
          disabled={loading || agents.length === 0}
          className="w-full rounded border border-forge-border bg-forge-bg px-3 py-2 text-forge-text outline-none focus:border-forge-accent"
        >
          <option value="">
            {loading ? 'Cargando…' : 'Seleccionar agente'}
          </option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1">
        <span className="text-forge-muted text-[11px] tracking-wider">
          Archivo (README / texto)
        </span>
        <input
          type="file"
          accept=".md,text/markdown,text/plain,.txt"
          onChange={handleFile}
          disabled={submitting}
          className="block w-full text-xs text-forge-muted file:mr-3 file:rounded file:border file:border-forge-border file:bg-forge-bg file:px-3 file:py-1.5 file:font-mono file:text-forge-text"
        />
        <p className="text-forge-muted text-[10px] leading-relaxed">
          Se envía como JSON{' '}
          <code className="text-forge-text/90">{`{ "data": { "text": "…" } }`}</code>{' '}
          (contenido leído como texto plano).
        </p>
      </label>

      {readError && (
        <p className="text-forge-accent text-xs">{readError}</p>
      )}

      {submitError && (
        <p className="text-forge-accent text-xs">{submitError}</p>
      )}

      <button
        type="submit"
        disabled={submitting || !agentId || !file}
        className="w-full rounded border border-forge-accent bg-forge-accent/15 py-2.5 text-forge-accent tracking-widest uppercase text-xs font-semibold transition hover:bg-forge-accent/25 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {submitting ? 'Enviando…' : 'Deploy task'}
      </button>
    </form>
  )
}

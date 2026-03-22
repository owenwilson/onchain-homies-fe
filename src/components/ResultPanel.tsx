import type { TaskResult } from '@/types'

type Props = {
  result: TaskResult | null
  onDismiss: () => void
}

export default function ResultPanel({ result, onDismiss }: Props) {
  if (!result) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-labelledby="result-title"
        className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-xl border border-forge-border bg-forge-surface shadow-[0_0_40px_rgba(232,65,66,0.12)] font-mono text-sm"
      >
        <div className="flex items-center justify-between border-b border-forge-border px-4 py-3">
          <h2
            id="result-title"
            className="text-forge-green text-xs tracking-widest uppercase"
          >
            Tarea completada · {result.agentName}
          </h2>
          <button
            type="button"
            onClick={onDismiss}
            className="rounded border border-forge-border px-2 py-1 text-[11px] text-forge-muted hover:text-forge-text"
          >
            Cerrar
          </button>
        </div>
        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-4">
          <div>
            <p className="text-forge-muted text-[10px] tracking-wider uppercase mb-1">
              Work
            </p>
            <p className="text-forge-text whitespace-pre-wrap">{result.work}</p>
          </div>
          <div>
            <p className="text-forge-muted text-[10px] tracking-wider uppercase mb-1">
              Result
            </p>
            <pre className="text-forge-text text-xs whitespace-pre-wrap rounded border border-forge-border bg-forge-bg p-3 overflow-x-auto">
              {result.result}
            </pre>
          </div>
          <p className="text-forge-amber text-xs">
            Profit:{' '}
            <span className="text-forge-green font-semibold">
              {result.profit.toFixed(6)}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

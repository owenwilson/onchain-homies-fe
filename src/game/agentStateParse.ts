/**
 * Interpreta el string `state` del backend.
 * - inprogress (y variantes) → mover al escritorio
 * - done → mover al sofá
 * Otros valores → sin cambio de posición.
 */
export function socketStateToTarget(
  raw: string,
): 'desk' | 'sofa' | null {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/_+/g, '-')

  if (s === 'done') return 'sofa'
  if (
    s === 'inprogress' ||
    s === 'in-progress' ||
    s === 'in_progress'
  ) {
    return 'desk'
  }
  return null
}

/** Backend base URL (REST + Socket.io). Override with VITE_API_BASE_URL. */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001'

/**
 * Simular REST mientras el backend no está listo.
 * - En dev: mock por defecto; pon `VITE_USE_MOCK_API=false` para API real.
 * - En prod: API real por defecto; `VITE_USE_MOCK_API=true` fuerza mock.
 */
export const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API === 'true' ||
  (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API !== 'false')

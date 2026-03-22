# onChain Homies — Frontend

Cliente web en React que muestra una escena 2D (Phaser) con “agentes” en una oficina, consume una API REST para listar agentes y enviar tareas, y se actualiza en tiempo real con **Socket.io** (no WebSocket crudo: el protocolo y reconexión los gestiona [Socket.io](https://socket.io/) sobre transportes como WebSocket o long-polling).

---

## Cómo arrancar el proyecto

### Requisitos

- Node.js 20+ (recomendado)
- npm (incluido con Node)

### Instalación

```bash
git clone <url-del-repo>
cd onchain-homies-fe
npm install
```

### Variables de entorno (opcional)

Crea un archivo `.env` o `.env.local` en la raíz del proyecto (Vite solo expone variables que empiezan por `VITE_`):

| Variable | Descripción |
|----------|-------------|
| `VITE_API_BASE_URL` | URL base del backend (REST + mismo origen para Socket.io). Por defecto: `http://localhost:3001` |
| `VITE_USE_MOCK_API` | `true` / `false`: fuerza o desactiva la **simulación REST** (ver más abajo) |

Si no defines nada, en **desarrollo** (`npm run dev`) la API REST está **simulada** por defecto. Para hablar con un backend real en local, usa por ejemplo:

```env
VITE_USE_MOCK_API=false
VITE_API_BASE_URL=http://localhost:3001
```

### Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo (Vite) con recarga en caliente |
| `npm run build` | Compilación TypeScript + bundle de producción en `dist/` |
| `npm run preview` | Sirve el build localmente para probar producción |
| `npm run lint` | ESLint |

Abre en el navegador la URL que muestra Vite (normalmente `http://localhost:5173`).

---

## Cómo funciona la plataforma

1. **Lista de agentes**  
   Al cargar, el hook `useAgents` hace `GET /api/agents` (o datos mock si `USE_MOCK_API` está activo). Los agentes se dibujan en la escena Phaser (hasta 3 slots) y aparecen en el desplegable del formulario.

2. **Enviar una tarea**  
   El usuario elige agente y un archivo de texto (p. ej. README). El contenido se lee como **texto plano** y se envía en JSON como `POST /api/tasks/:agentId` con cuerpo `{ "data": { "text": "..." } }`.

3. **Tiempo real (Socket.io)**  
   El cliente escucha el evento **`agent-state-update`**. Según el campo `state`, cada agente (identificado por **`agentId`** = `id` de `GET /api/agents`) se mueve en la escena pixel art al **escritorio** (`inprogress`) o al **sofá** (`done`). Si `state` es `done`, también se puede mostrar el panel de resultado con el texto de `details.task`.

4. **Phaser**  
   La escena dibuja suelo en mosaico, zona de escritorio y zona de sofá. Los personajes son placeholders (rectángulos) hasta cargar sprites. `GameContainer` llama a `dispatchToScene` con el evento normalizado.

---

## API REST

Base URL: `VITE_API_BASE_URL` (por defecto `http://localhost:3001`).

### `GET /api/agents`

**Respuesta esperada:** array JSON. Cada elemento debe incluir al menos `id` y `name` (otros campos se ignoran).

```json
[
  { "id": "uuid-o-id", "name": "claude" }
]
```

**Tipos TypeScript:** `Agent` en `src/types/index.ts`.

**Dónde tocar el código**

| Archivo | Rol |
|---------|-----|
| `src/types/index.ts` | Forma de `Agent` |
| `src/hooks/useAgents.ts` | Fetch, parseo y validación del array |
| `src/lib/mockApi.ts` | Datos simulados cuando `USE_MOCK_API` está activo |

---

### `POST /api/tasks/:agentId`

`:agentId` es el `id` del agente (UUID u otro string que devuelva `GET /api/agents`).

**Headers:** `Content-Type: application/json`

**Cuerpo:**

```json
{
  "data": {
    "text": "contenido de la tarea en texto plano (p. ej. README leído en el cliente)"
  }
}
```

**Respuesta:** el front solo comprueba que la petición sea correcta (`2xx`); no asume un JSON concreto del body de respuesta para el flujo básico.

**Tipos TypeScript:** `TaskData` y `TaskSubmitBody` en `src/types/index.ts`.

**Dónde tocar el código**

| Archivo | Rol |
|---------|-----|
| `src/types/index.ts` | Ampliar `TaskData` / `TaskSubmitBody` cuando el backend defina más campos |
| `src/hooks/useSubmitTask.ts` | URL, método, serialización JSON |
| `src/components/TaskForm.tsx` | Cómo se obtiene el texto (ahora: lectura del archivo) |
| `src/lib/mockApi.ts` | Simulación del POST |

---

## Socket.io — eventos que espera el cliente

Importante: **no** se usa la API `WebSocket` del navegador directamente. El paquete `socket.io-client` negocia con el servidor Socket.io y puede usar WebSocket u otros transportes.

**Conexión:** misma base que `VITE_API_BASE_URL`, p. ej. `io('http://localhost:3001')`.  
**Implementación:** `src/hooks/useSocket.ts`.

El servidor debe **emitir** (servidor → cliente) el evento:

### `agent-state-update`

Payload JSON (ejemplo):

```json
{
  "agentId": "ahahdkhadkhakjdhaskjd",
  "state": "task-error",
  "details": {
    "task": "task crear un componente se a terminado"
  },
  "timestamp": 1774158974254
}
```

| Campo | Uso en el cliente |
|-------|-------------------|
| `agentId` | Debe coincidir con el **`id`** del agente en `GET /api/agents` (no el nombre). Así Phaser sabe qué personaje mover. |
| `state` | Tras normalizar (minúsculas, espacios como guiones): **`inprogress`** (también `in-progress`, `in_progress`) → mueve al **escritorio**. **`done`** → mueve al **sofá**. Otros valores (p. ej. `task-error`) **no cambian** la posición por ahora. |
| `details.task` | Texto libre; si `state` es `done`, el panel de resultado lo muestra. |
| `timestamp` | Opcional; se conserva en el tipo si viene en el payload. |

**Dónde modificar contratos Socket.io**

| Archivo | Rol |
|---------|-----|
| `src/types/index.ts` | `AgentStateUpdateEvent` |
| `src/hooks/useSocket.ts` | Listener `agent-state-update`, parseo del payload |
| `src/game/agentStateParse.ts` | Mapeo `state` → escritorio / sofá |
| `src/game/constants.ts` | Posiciones `deskPos` / `sofaPos` por slot |
| `src/App.tsx` | Panel de resultado cuando `state === 'done'` |

Si cambian los valores de `state` en el backend, actualiza `socketStateToTarget` en `agentStateParse.ts`.

---

## Estructura útil del repositorio

```
src/
├── types/index.ts          # Contratos REST + Socket.io + UI
├── lib/config.ts           # API_BASE_URL, USE_MOCK_API
├── lib/mockApi.ts          # Simulación REST
├── hooks/useAgents.ts      # GET agentes
├── hooks/useSubmitTask.ts  # POST tarea
├── hooks/useSocket.ts      # Cliente Socket.io
├── game/                   # Phaser: escena, sprites, constantes
├── components/             # GameContainer, TaskForm, ResultPanel
├── App.tsx
└── main.tsx
```

---

## Backend y CORS

El navegador llamará a `VITE_API_BASE_URL` desde el origen de Vite (p. ej. `http://localhost:5173`). El backend debe permitir ese origen en CORS y exponer Socket.io en la misma base URL que uses en el cliente.

---

## Licencia

[MIT](LICENSE) — Copyright (c) 2026 onChain Homies contributors.

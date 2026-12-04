# Jes-s-Ram-rez-Cruz
Creator

## Contenido

- **[Exness para Claude](#exness-para-claude-servidor-mcp)**: servidor MCP para consultar y operar una cuenta Exness (MT5) desde Claude.
- **[Clips virales](#clips-virales-skill)**: skill que convierte vídeos largos en clips verticales con subtítulos.
- **ECC (Everything Claude Code)**: agentes, comandos y skills de desarrollo en `.claude/` (ver `CLAUDE.md`).

## Clips virales (skill)

Skill de Claude Code en `.claude/skills/clips-virales/`. Le das un vídeo largo (podcast, entrevista,
directo, vídeo propio de YouTube) y Claude:

1. Lo transcribe con tiempos por palabra (`faster-whisper`).
2. Elige los mejores momentos (gancho en los primeros 3 s, se entienden solos, 20–60 s) y te los muestra en una tabla.
3. Corta cada clip en vertical 9:16 (1080×1920) con subtítulos estilo TikTok (palabra activa resaltada) y un título gancho arriba.
4. Escribe título, descripción y hashtags para publicar.

Instalación (una vez; necesitas `ffmpeg` instalado):

```bash
python3 -m venv .venv
.venv/bin/pip install -r .claude/skills/clips-virales/requirements.txt
```

Uso: abre Claude Code en este repo y pide, por ejemplo, «Saca 5 clips virales de `mi-podcast.mp4`».
Los clips se guardan en `clips/` (no se suben al repositorio).

## Exness para Claude (servidor MCP)

Servidor MCP que conecta Claude con tu cuenta **Exness** (MetaTrader 4/5) a través de
[MetaApi.cloud](https://metaapi.cloud). Exness no tiene una API pública propia, así que
MetaApi mantiene un terminal MetaTrader en la nube conectado a tu cuenta y lo expone por REST.

### Herramientas

| Lectura | Trading (requiere `EXNESS_ALLOW_TRADING=true`) |
| --- | --- |
| `get_account_info`: saldo, equity, margen | `place_market_order`: compra/venta a mercado |
| `get_positions`: posiciones abiertas | `place_pending_order`: limit / stop |
| `get_orders`: órdenes pendientes | `modify_position`: cambiar SL/TP |
| `get_history_deals`: historial | `close_position`: cierre total o parcial |
| `get_price`: bid/ask actual | `close_positions_by_symbol` |
| `get_symbol_spec`, `list_symbols` | `modify_order`, `cancel_order` |
| `get_candles`: velas históricas | |

Protecciones: el trading viene **desactivado** por defecto, cada orden se limita a
`EXNESS_MAX_VOLUME` lotes (1.0 por defecto) y Claude Code pide permiso antes de cada llamada.

### 1. Conectar Exness a MetaApi

1. Crea una cuenta en <https://app.metaapi.cloud>.
2. En **Accounts → Add account**, añade tu cuenta Exness MT5 (o MT4): login, contraseña de
   trading y servidor (p. ej. `Exness-MT5Real8` o `Exness-MT5Trial`; lo ves en tu Área Personal de Exness).
   Te recomiendo empezar con una **cuenta demo**.
3. Copia el **Account ID** que te da MetaApi (no es tu login de Exness) y la **región** de la cuenta.
4. En **API access** (<https://app.metaapi.cloud/token>) genera un **token de API**.

### 2. Instalar

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

### 3. Añadirlo a Claude

**Claude Code** (en este repo): el archivo `.mcp.json` ya registra el servidor `exness`.
Define las variables de entorno antes de abrir Claude Code:

```bash
export METAAPI_TOKEN="tu-token"
export METAAPI_ACCOUNT_ID="tu-account-id"
export METAAPI_REGION="new-york"        # o london, singapore…
export EXNESS_ALLOW_TRADING="true"      # omítelo para solo lectura
export EXNESS_MAX_VOLUME="0.1"
claude
```

**Claude Desktop**: añade a `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "exness": {
      "command": "/ruta/al/repo/.venv/bin/python",
      "args": ["-m", "exness_mcp.server"],
      "cwd": "/ruta/al/repo",
      "env": {
        "METAAPI_TOKEN": "tu-token",
        "METAAPI_ACCOUNT_ID": "tu-account-id",
        "METAAPI_REGION": "new-york",
        "EXNESS_ALLOW_TRADING": "true",
        "EXNESS_MAX_VOLUME": "0.1"
      }
    }
  }
}
```

No subas nunca tu token al repositorio.

### Ejemplos

- «¿Cuál es mi saldo y margen libre en Exness?»
- «Muéstrame mis posiciones abiertas y el beneficio total.»
- «Compra 0.01 lotes de EURUSD con SL en 1.0500 y TP en 1.0700.»
- «Mueve el stop loss de mi posición de oro a break-even.»

> Operar con apalancamiento conlleva un riesgo alto de pérdida. Revisa siempre cada orden antes de aprobarla.

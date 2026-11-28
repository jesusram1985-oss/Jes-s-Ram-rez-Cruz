# Jesús Ramírez Cruz

Repositorio de herramientas propias para trabajar con Claude.

| Proyecto | Qué hace |
| --- | --- |
| [`exness_mcp`](exness_mcp/server.py) | Conecta Claude con una cuenta Exness (MetaTrader 4/5) para consultar y operar. |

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
| `calculate_position_size`: lotes según % de riesgo y SL | |
| `get_server_status`: configuración activa (sin llamar a MetaApi) | |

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
- «¿Cuántos lotes de XAUUSD puedo comprar arriesgando un 1 % con el stop en 2600?»
- «Muéstrame mis posiciones abiertas y el beneficio total.»
- «Compra 0.01 lotes de EURUSD con SL en 1.0500 y TP en 1.0700.»
- «Mueve el stop loss de mi posición de oro a break-even.»

### Pruebas

```bash
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest -q
```

Las pruebas no se conectan a MetaApi y se ejecutan también en GitHub Actions en cada push.

> Operar con apalancamiento conlleva un riesgo alto de pérdida. Revisa siempre cada orden antes de aprobarla.

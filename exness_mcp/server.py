"""Servidor MCP para operar una cuenta Exness (MetaTrader 4/5) desde Claude.

Exness no ofrece una API pública propia; la conexión se hace a través de
MetaApi.cloud, que mantiene un terminal MetaTrader en la nube conectado a tu
cuenta Exness y lo expone por REST.

Variables de entorno:
    METAAPI_TOKEN          Token de API de MetaApi (obligatorio).
    METAAPI_ACCOUNT_ID     ID de la cuenta en MetaApi (no tu login de Exness).
    METAAPI_REGION         Región de la cuenta en MetaApi (por defecto: new-york).
    EXNESS_ALLOW_TRADING   "true" para habilitar las herramientas que operan.
                           Por defecto está desactivado (solo lectura).
    EXNESS_MAX_VOLUME      Volumen máximo en lotes por orden (por defecto: 1.0).
"""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from typing import Any, Literal

import httpx
from mcp.server.mcpserver import MCPServer

TOKEN = os.environ.get("METAAPI_TOKEN", "")
ACCOUNT_ID = os.environ.get("METAAPI_ACCOUNT_ID", "")
REGION = os.environ.get("METAAPI_REGION", "new-york")
ALLOW_TRADING = os.environ.get("EXNESS_ALLOW_TRADING", "false").lower() in ("1", "true", "yes", "si", "sí")
MAX_VOLUME = float(os.environ.get("EXNESS_MAX_VOLUME", "1.0"))

CLIENT_API = f"https://mt-client-api-v1.{REGION}.agiliumtrade.ai"
MARKET_DATA_API = f"https://mt-market-data-client-api-v1.{REGION}.agiliumtrade.ai"

TIMEFRAMES = ("1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w", "1mn")

mcp = MCPServer(
    name="exness",
    instructions=(
        "Herramientas para la cuenta Exness (MetaTrader) del usuario vía MetaApi. "
        "Antes de cualquier operación de trading, resume al usuario símbolo, "
        "dirección, volumen, SL y TP y pide confirmación explícita. Nunca operes "
        "por iniciativa propia ni repitas una orden que pudo haberse ejecutado; "
        "consulta posiciones/órdenes primero."
    ),
)


class ExnessError(RuntimeError):
    pass


def _account_path() -> str:
    if not TOKEN or not ACCOUNT_ID:
        raise ExnessError(
            "Faltan METAAPI_TOKEN o METAAPI_ACCOUNT_ID. Configúralos en el entorno del servidor MCP."
        )
    return f"/users/current/accounts/{ACCOUNT_ID}"


async def _request(method: str, base: str, path: str, **kwargs: Any) -> Any:
    headers = {"auth-token": TOKEN, "Accept": "application/json"}
    async with httpx.AsyncClient(base_url=base, headers=headers, timeout=60) as client:
        resp = await client.request(method, path, **kwargs)
    if resp.status_code >= 400:
        try:
            detail = resp.json()
        except ValueError:
            detail = resp.text
        raise ExnessError(f"MetaApi devolvió {resp.status_code}: {detail}")
    return resp.json() if resp.content else None


async def _get(path: str, base: str = CLIENT_API, **params: Any) -> Any:
    clean = {k: v for k, v in params.items() if v is not None}
    return await _request("GET", base, _account_path() + path, params=clean)


async def _trade(body: dict[str, Any]) -> Any:
    if not ALLOW_TRADING:
        raise ExnessError(
            "El trading está desactivado. Define EXNESS_ALLOW_TRADING=true en la "
            "configuración del servidor MCP para habilitarlo."
        )
    volume = body.get("volume")
    if volume is not None:
        if volume <= 0:
            raise ExnessError("El volumen debe ser mayor que 0.")
        if volume > MAX_VOLUME:
            raise ExnessError(
                f"Volumen {volume} supera el máximo permitido ({MAX_VOLUME} lotes, EXNESS_MAX_VOLUME)."
            )
    clean = {k: v for k, v in body.items() if v is not None}
    result = await _request("POST", CLIENT_API, _account_path() + "/trade", json=clean)
    code = (result or {}).get("stringCode", "")
    if code and code not in ("TRADE_RETCODE_DONE", "TRADE_RETCODE_PLACED", "TRADE_RETCODE_DONE_PARTIAL"):
        raise ExnessError(f"Operación rechazada por el servidor: {result}")
    return result


def _iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


# --------------------------------------------------------------------------
# Lectura
# --------------------------------------------------------------------------


@mcp.tool(description="Información de la cuenta: saldo, equity, margen, margen libre, apalancamiento y divisa.")
async def get_account_info() -> Any:
    return await _get("/account-information")


@mcp.tool(description="Posiciones abiertas con precio de entrada, SL, TP, volumen y beneficio actual.")
async def get_positions() -> Any:
    return await _get("/positions")


@mcp.tool(description="Órdenes pendientes (limit/stop) activas.")
async def get_orders() -> Any:
    return await _get("/orders")


@mcp.tool(
    description=(
        "Historial de operaciones (deals) cerradas. Usa `days` para los últimos N días, "
        "o `start`/`end` en ISO 8601 (p. ej. 2026-11-01T00:00:00Z)."
    )
)
async def get_history_deals(days: int = 7, start: str | None = None, end: str | None = None, limit: int = 500) -> Any:
    end_dt = datetime.fromisoformat(end.replace("Z", "+00:00")) if end else datetime.now(timezone.utc)
    start_dt = datetime.fromisoformat(start.replace("Z", "+00:00")) if start else end_dt - timedelta(days=days)
    return await _get(f"/history-deals/time/{_iso(start_dt)}/{_iso(end_dt)}", limit=limit)


@mcp.tool(description="Precio actual (bid/ask) de un símbolo, p. ej. EURUSD, XAUUSD, BTCUSD. En Exness algunos símbolos llevan sufijo (EURUSDm).")
async def get_price(symbol: str) -> Any:
    return await _get(f"/symbols/{symbol}/current-price")


@mcp.tool(description="Especificación de un símbolo: tamaño de contrato, volumen mínimo/máximo, paso de volumen, dígitos.")
async def get_symbol_spec(symbol: str) -> Any:
    return await _get(f"/symbols/{symbol}/specification")


@mcp.tool(description="Lista de símbolos disponibles en la cuenta.")
async def list_symbols() -> Any:
    return await _get("/symbols")


@mcp.tool(
    description=(
        "Velas históricas de un símbolo. timeframe: 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1mn. "
        "Devuelve hasta `limit` velas que terminan en `start_time` (ISO 8601) o ahora."
    )
)
async def get_candles(symbol: str, timeframe: str = "1h", limit: int = 100, start_time: str | None = None) -> Any:
    if timeframe not in TIMEFRAMES:
        raise ExnessError(f"Timeframe no válido. Usa uno de: {', '.join(TIMEFRAMES)}")
    return await _get(
        f"/historical-market-data/symbols/{symbol}/timeframes/{timeframe}/candles",
        base=MARKET_DATA_API,
        limit=min(limit, 1000),
        startTime=start_time,
    )


# --------------------------------------------------------------------------
# Trading (requiere EXNESS_ALLOW_TRADING=true)
# --------------------------------------------------------------------------


@mcp.tool(description="Abre una orden a mercado. side: buy o sell. volume en lotes. Pide confirmación al usuario antes de llamarla.")
async def place_market_order(
    symbol: str,
    side: Literal["buy", "sell"],
    volume: float,
    stop_loss: float | None = None,
    take_profit: float | None = None,
    comment: str | None = None,
) -> Any:
    return await _trade(
        {
            "actionType": "ORDER_TYPE_BUY" if side == "buy" else "ORDER_TYPE_SELL",
            "symbol": symbol,
            "volume": volume,
            "stopLoss": stop_loss,
            "takeProfit": take_profit,
            "comment": comment,
        }
    )


@mcp.tool(description="Coloca una orden pendiente. order_type: buy_limit, sell_limit, buy_stop, sell_stop. Pide confirmación al usuario antes de llamarla.")
async def place_pending_order(
    symbol: str,
    order_type: Literal["buy_limit", "sell_limit", "buy_stop", "sell_stop"],
    volume: float,
    open_price: float,
    stop_loss: float | None = None,
    take_profit: float | None = None,
    comment: str | None = None,
) -> Any:
    return await _trade(
        {
            "actionType": f"ORDER_TYPE_{order_type.upper()}",
            "symbol": symbol,
            "volume": volume,
            "openPrice": open_price,
            "stopLoss": stop_loss,
            "takeProfit": take_profit,
            "comment": comment,
        }
    )


@mcp.tool(description="Modifica el stop loss y/o take profit de una posición abierta.")
async def modify_position(position_id: str, stop_loss: float | None = None, take_profit: float | None = None) -> Any:
    if stop_loss is None and take_profit is None:
        raise ExnessError("Indica stop_loss o take_profit.")
    return await _trade(
        {"actionType": "POSITION_MODIFY", "positionId": position_id, "stopLoss": stop_loss, "takeProfit": take_profit}
    )


@mcp.tool(description="Cierra una posición. Si se indica `volume`, la cierra parcialmente. Pide confirmación al usuario antes de llamarla.")
async def close_position(position_id: str, volume: float | None = None) -> Any:
    if volume is not None:
        return await _trade({"actionType": "POSITION_PARTIAL", "positionId": position_id, "volume": volume})
    return await _trade({"actionType": "POSITION_CLOSE_ID", "positionId": position_id})


@mcp.tool(description="Cierra todas las posiciones abiertas de un símbolo. Pide confirmación al usuario antes de llamarla.")
async def close_positions_by_symbol(symbol: str) -> Any:
    return await _trade({"actionType": "POSITIONS_CLOSE_SYMBOL", "symbol": symbol})


@mcp.tool(description="Modifica precio, SL o TP de una orden pendiente.")
async def modify_order(
    order_id: str, open_price: float, stop_loss: float | None = None, take_profit: float | None = None
) -> Any:
    return await _trade(
        {
            "actionType": "ORDER_MODIFY",
            "orderId": order_id,
            "openPrice": open_price,
            "stopLoss": stop_loss,
            "takeProfit": take_profit,
        }
    )


@mcp.tool(description="Cancela una orden pendiente.")
async def cancel_order(order_id: str) -> Any:
    return await _trade({"actionType": "ORDER_CANCEL", "orderId": order_id})


def main() -> None:
    mcp.run("stdio")


if __name__ == "__main__":
    main()

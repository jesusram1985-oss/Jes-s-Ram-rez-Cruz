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
from mcp.server.mcpserver.exceptions import ToolError

TOKEN = os.environ.get("METAAPI_TOKEN", "")
ACCOUNT_ID = os.environ.get("METAAPI_ACCOUNT_ID", "")
REGION = os.environ.get("METAAPI_REGION", "new-york")
ALLOW_TRADING = os.environ.get("EXNESS_ALLOW_TRADING", "false").lower() in ("1", "true", "yes", "si", "sí")


def _env_float(name: str, default: float) -> float:
    raw = os.environ.get(name, "")
    try:
        return float(raw) if raw.strip() else default
    except ValueError:
        return default


MAX_VOLUME = _env_float("EXNESS_MAX_VOLUME", 1.0)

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


class ExnessError(ToolError):
    """Error que se muestra tal cual a Claude (no se trata como un fallo interno)."""


def _account_path() -> str:
    if not TOKEN or not ACCOUNT_ID:
        raise ExnessError(
            "Faltan METAAPI_TOKEN o METAAPI_ACCOUNT_ID. Configúralos en el entorno del servidor MCP."
        )
    return f"/users/current/accounts/{ACCOUNT_ID}"


async def _request(method: str, base: str, path: str, **kwargs: Any) -> Any:
    headers = {"auth-token": TOKEN, "Accept": "application/json"}
    try:
        async with httpx.AsyncClient(base_url=base, headers=headers, timeout=60) as client:
            resp = await client.request(method, path, **kwargs)
    except httpx.TimeoutException as exc:
        raise ExnessError(
            "MetaApi no respondió a tiempo. Si era una orden, revisa posiciones/órdenes "
            "antes de reintentar: pudo haberse ejecutado."
        ) from exc
    except httpx.RequestError as exc:
        raise ExnessError(f"No se pudo conectar con MetaApi ({REGION}): {exc}") from exc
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


@mcp.tool(
    description=(
        "Estado de la configuración del servidor: si el trading está habilitado, volumen "
        "máximo por orden, región de MetaApi y si hay credenciales. No contacta con MetaApi."
    )
)
async def get_server_status() -> dict[str, Any]:
    return {
        "trading_enabled": ALLOW_TRADING,
        "max_volume_lots": MAX_VOLUME,
        "region": REGION,
        "token_configured": bool(TOKEN),
        "account_id_configured": bool(ACCOUNT_ID),
    }


def _size_position(
    *,
    balance: float,
    risk_percent: float,
    entry: float,
    stop_loss: float,
    tick_size: float,
    tick_value: float,
    min_volume: float,
    max_volume: float,
    volume_step: float,
) -> dict[str, Any]:
    """Calcula el volumen en lotes para arriesgar `risk_percent` del saldo hasta el SL."""
    if risk_percent <= 0 or risk_percent > 100:
        raise ExnessError("risk_percent debe estar entre 0 y 100.")
    distance = abs(entry - stop_loss)
    if distance <= 0:
        raise ExnessError("El stop loss debe ser distinto del precio de entrada.")
    if tick_size <= 0 or tick_value <= 0:
        raise ExnessError("La especificación del símbolo no trae tickSize/tickValue válidos.")
    risk_amount = balance * risk_percent / 100
    loss_per_lot = distance / tick_size * tick_value
    raw = risk_amount / loss_per_lot
    step = volume_step if volume_step > 0 else 0.01
    volume = int(raw / step + 1e-9) * step
    volume = round(min(volume, max_volume, MAX_VOLUME), 8)
    notes = []
    if volume < min_volume:
        notes.append(
            f"El riesgo pedido da {raw:.4f} lotes, por debajo del mínimo del símbolo ({min_volume}). "
            "Amplía el riesgo o acerca el stop loss."
        )
        volume = 0.0
    if raw > MAX_VOLUME:
        notes.append(f"Limitado por EXNESS_MAX_VOLUME ({MAX_VOLUME} lotes).")
    return {
        "volume_lots": volume,
        "risk_amount": round(risk_amount, 2),
        "actual_risk": round(volume * loss_per_lot, 2),
        "stop_distance": distance,
        "loss_per_lot_at_sl": round(loss_per_lot, 2),
        "notes": notes,
    }


@mcp.tool(
    description=(
        "Calcula cuántos lotes abrir para arriesgar `risk_percent` % del saldo si salta el "
        "stop loss. Si no se indica `entry`, usa el precio actual (ask para buy, bid para sell). "
        "Solo calcula; no abre ninguna orden."
    )
)
async def calculate_position_size(
    symbol: str,
    side: Literal["buy", "sell"],
    stop_loss: float,
    risk_percent: float = 1.0,
    entry: float | None = None,
) -> dict[str, Any]:
    account = await _get("/account-information")
    spec = await _get(f"/symbols/{symbol}/specification")
    price = await _get(f"/symbols/{symbol}/current-price")
    if entry is None:
        entry = price["ask"] if side == "buy" else price["bid"]
    if (side == "buy" and stop_loss >= entry) or (side == "sell" and stop_loss <= entry):
        raise ExnessError(
            "El stop loss está del lado equivocado: en una compra va por debajo de la entrada "
            "y en una venta por encima."
        )
    tick_value = price.get("lossTickValue") or price.get("profitTickValue") or 0
    result = _size_position(
        balance=float(account.get("balance", 0)),
        risk_percent=risk_percent,
        entry=float(entry),
        stop_loss=stop_loss,
        tick_size=float(spec.get("tickSize", 0)),
        tick_value=float(tick_value),
        min_volume=float(spec.get("minVolume", 0.01)),
        max_volume=float(spec.get("maxVolume", MAX_VOLUME)),
        volume_step=float(spec.get("volumeStep", 0.01)),
    )
    result.update({"symbol": symbol, "side": side, "entry": entry, "currency": account.get("currency")})
    return result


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

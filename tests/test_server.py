import pytest

from exness_mcp import server
from exness_mcp.server import ExnessError, _size_position

pytestmark = pytest.mark.anyio


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
def creds(monkeypatch):
    monkeypatch.setattr(server, "TOKEN", "t")
    monkeypatch.setattr(server, "ACCOUNT_ID", "acc")


def size(**kw):
    base = dict(
        balance=10_000, risk_percent=1, entry=1.1000, stop_loss=1.0950,
        tick_size=0.00001, tick_value=1.0, min_volume=0.01, max_volume=100, volume_step=0.01,
    )
    base.update(kw)
    return _size_position(**base)


def test_size_eurusd_one_percent(monkeypatch):
    monkeypatch.setattr(server, "MAX_VOLUME", 10.0)
    # 50 pips = 500 ticks * $1 = $500 por lote; riesgo $100 -> 0.2 lotes
    r = size()
    assert r["volume_lots"] == pytest.approx(0.2)
    assert r["actual_risk"] == pytest.approx(100)


def test_size_rounds_down_to_step(monkeypatch):
    monkeypatch.setattr(server, "MAX_VOLUME", 10.0)
    r = size(balance=10_370)
    assert r["volume_lots"] == pytest.approx(0.2)  # 0.2074 -> 0.20


def test_size_capped_by_max_volume(monkeypatch):
    monkeypatch.setattr(server, "MAX_VOLUME", 0.1)
    r = size()
    assert r["volume_lots"] == pytest.approx(0.1)
    assert r["notes"]


def test_size_below_min_volume_returns_zero(monkeypatch):
    monkeypatch.setattr(server, "MAX_VOLUME", 10.0)
    r = size(balance=10)
    assert r["volume_lots"] == 0
    assert r["notes"]


@pytest.mark.parametrize("kw", [{"stop_loss": 1.1}, {"risk_percent": 0}, {"tick_size": 0}])
def test_size_rejects_bad_input(kw):
    with pytest.raises(ExnessError):
        size(**kw)


def test_errors_are_tool_errors():
    from mcp.server.mcpserver.exceptions import ToolError
    assert issubclass(ExnessError, ToolError)


async def test_trade_blocked_when_disabled(monkeypatch, creds):
    monkeypatch.setattr(server, "ALLOW_TRADING", False)
    with pytest.raises(ExnessError, match="desactivado"):
        await server.place_market_order("EURUSD", "buy", 0.01)


async def test_trade_volume_limit(monkeypatch, creds):
    monkeypatch.setattr(server, "ALLOW_TRADING", True)
    monkeypatch.setattr(server, "MAX_VOLUME", 0.5)
    with pytest.raises(ExnessError, match="supera"):
        await server.place_market_order("EURUSD", "buy", 1.0)


async def test_trade_sends_body_and_checks_retcode(monkeypatch, creds):
    monkeypatch.setattr(server, "ALLOW_TRADING", True)
    calls = []

    async def fake_request(method, base, path, **kw):
        calls.append((method, path, kw["json"]))
        return {"stringCode": "TRADE_RETCODE_DONE", "positionId": "1"}

    monkeypatch.setattr(server, "_request", fake_request)
    await server.place_market_order("EURUSD", "sell", 0.01, stop_loss=1.2)
    method, path, body = calls[0]
    assert (method, path) == ("POST", "/users/current/accounts/acc/trade")
    assert body == {"actionType": "ORDER_TYPE_SELL", "symbol": "EURUSD", "volume": 0.01, "stopLoss": 1.2}

    async def rejected(*a, **kw):
        return {"stringCode": "TRADE_RETCODE_NO_MONEY"}

    monkeypatch.setattr(server, "_request", rejected)
    with pytest.raises(ExnessError, match="rechazada"):
        await server.place_market_order("EURUSD", "buy", 0.01)


async def test_position_size_rejects_wrong_side_stop(monkeypatch, creds):
    async def fake_get(path, base=None, **kw):
        if path.endswith("current-price"):
            return {"bid": 1.1, "ask": 1.1001, "lossTickValue": 1}
        return {"balance": 1000}

    monkeypatch.setattr(server, "_get", fake_get)
    with pytest.raises(ExnessError, match="equivocado"):
        await server.calculate_position_size("EURUSD", "buy", stop_loss=1.2)


async def test_missing_credentials(monkeypatch):
    monkeypatch.setattr(server, "TOKEN", "")
    with pytest.raises(ExnessError, match="METAAPI_TOKEN"):
        await server.get_account_info()

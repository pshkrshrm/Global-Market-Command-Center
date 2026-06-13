from datetime import UTC, datetime
from typing import Any

import httpx

from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class YahooProvider(MarketDataProvider):
    """Yahoo Finance quote provider with an explicit offline fallback."""

    BASE_URL = "https://query1.finance.yahoo.com/v7/finance/quote"

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        if not symbols:
            return []

        try:
            with httpx.Client(
                timeout=httpx.Timeout(5.0, connect=2.0),
                headers={"User-Agent": "GlobalMarketCommandCenter/0.1"},
            ) as client:
                response = client.get(self.BASE_URL, params={"symbols": ",".join(symbols)})
                response.raise_for_status()
                results = response.json().get("quoteResponse", {}).get("result", [])
        except (httpx.HTTPError, ValueError):
            return [_fallback_quote(symbol) for symbol in symbols]

        quote_by_symbol = {_normalize_symbol(item.get("symbol", "")): item for item in results}
        return [_quote_from_payload(symbol, quote_by_symbol.get(_normalize_symbol(symbol))) for symbol in symbols]

    def get_news(self, categories: list[str]) -> list[NewsItem]:
        now = datetime.now(UTC).isoformat()
        return [
            NewsItem(
                id=f"{category}-{index}",
                title=title,
                source=source,
                category=category,
                url="https://example.com/market-news",
                published_at=now,
            )
            for index, (category, title, source) in enumerate(_NEWS)
            if category in categories
        ]


_NAMES = {
    "^NSEI": "NIFTY 50",
    "^BSESN": "SENSEX",
    "^NSEBANK": "BANK NIFTY",
    "^DJI": "Dow Jones",
    "^IXIC": "NASDAQ",
    "^GSPC": "S&P 500",
    "GC=F": "Gold",
    "SI=F": "Silver",
    "CL=F": "Crude Oil",
    "NG=F": "Natural Gas",
    "USDINR=X": "USD/INR",
    "EURINR=X": "EUR/INR",
    "GBPINR=X": "GBP/INR",
    "USDEUR=X": "USD/EUR",
    "USDJPY=X": "USD/JPY",
    "RELIANCE.NS": "Reliance Industries",
    "TCS.NS": "Tata Consultancy Services",
    "INFY.NS": "Infosys",
    "AAPL": "Apple Inc.",
    "MSFT": "Microsoft Corporation",
}

_FALLBACK_SNAPSHOT = {
    "^NSEI": {
        "price": 22662.1,
        "change": 124.95,
        "change_percent": 0.55,
        "currency": "INR",
        "volume": None,
        "fifty_two_week_high": 26277.35,
        "fifty_two_week_low": 21281.45,
    },
    "^BSESN": {
        "price": 74753.89,
        "change": 390.62,
        "change_percent": 0.53,
        "currency": "INR",
        "volume": None,
        "fifty_two_week_high": 85978.25,
        "fifty_two_week_low": 70001.48,
    },
    "^NSEBANK": {
        "price": 48765.4,
        "change": 269.15,
        "change_percent": 0.55,
        "currency": "INR",
        "volume": None,
        "fifty_two_week_high": 54467.35,
        "fifty_two_week_low": 44807.3,
    },
    "^DJI": {
        "price": 39872.99,
        "change": -123.05,
        "change_percent": -0.31,
        "currency": "USD",
        "volume": None,
        "fifty_two_week_high": 45054.36,
        "fifty_two_week_low": 36611.78,
    },
    "^IXIC": {
        "price": 16832.62,
        "change": -188.1,
        "change_percent": -1.11,
        "currency": "USD",
        "volume": None,
        "fifty_two_week_high": 20204.58,
        "fifty_two_week_low": 14784.03,
    },
    "^GSPC": {
        "price": 5303.27,
        "change": -57.58,
        "change_percent": -1.07,
        "currency": "USD",
        "volume": None,
        "fifty_two_week_high": 6147.43,
        "fifty_two_week_low": 4835.04,
    },
    "GC=F": {"price": 2415.3, "change": 28.4, "change_percent": 1.19, "currency": "USD"},
    "SI=F": {"price": 31.47, "change": 0.32, "change_percent": 1.03, "currency": "USD"},
    "CL=F": {"price": 77.58, "change": -0.35, "change_percent": -0.45, "currency": "USD"},
    "NG=F": {"price": 2.94, "change": 0.06, "change_percent": 2.08, "currency": "USD"},
    "USDINR=X": {"price": 83.42, "change": 0.12, "change_percent": 0.14, "currency": "INR"},
    "EURINR=X": {"price": 90.45, "change": 0.21, "change_percent": 0.23, "currency": "INR"},
    "GBPINR=X": {"price": 106.25, "change": 0.18, "change_percent": 0.17, "currency": "INR"},
    "USDEUR=X": {"price": 0.9241, "change": -0.0012, "change_percent": -0.13, "currency": "EUR"},
    "USDJPY=X": {"price": 155.34, "change": 0.27, "change_percent": 0.17, "currency": "JPY"},
    "RELIANCE.NS": {"price": 2945.65, "change": 36.1, "change_percent": 1.24, "currency": "INR"},
    "TCS.NS": {"price": 4153.2, "change": -32.65, "change_percent": -0.78, "currency": "INR"},
    "INFY.NS": {"price": 1512.8, "change": -5.48, "change_percent": -0.36, "currency": "INR"},
    "AAPL": {"price": 196.45, "change": 1.18, "change_percent": 0.6, "currency": "USD"},
    "MSFT": {"price": 425.78, "change": 2.53, "change_percent": 0.6, "currency": "USD"},
}


def _normalize_symbol(symbol: str) -> str:
    return symbol.upper()


def _quote_from_payload(symbol: str, payload: dict[str, Any] | None) -> Quote:
    if not payload:
        return _fallback_quote(symbol)

    market_time = payload.get("regularMarketTime")
    as_of = (
        datetime.fromtimestamp(market_time, UTC).isoformat()
        if isinstance(market_time, int | float)
        else datetime.now(UTC).isoformat()
    )
    return Quote(
        symbol=symbol,
        name=payload.get("shortName") or payload.get("longName") or _NAMES.get(symbol, symbol),
        price=float(payload.get("regularMarketPrice") or 0),
        change=float(payload.get("regularMarketChange") or 0),
        change_percent=float(payload.get("regularMarketChangePercent") or 0),
        volume=payload.get("regularMarketVolume"),
        fifty_two_week_high=payload.get("fiftyTwoWeekHigh"),
        fifty_two_week_low=payload.get("fiftyTwoWeekLow"),
        currency=payload.get("currency") or _default_currency(symbol),
        data_provider="yahoo",
        is_live=True,
        as_of=as_of,
    )


def _fallback_quote(symbol: str) -> Quote:
    snapshot = _FALLBACK_SNAPSHOT.get(symbol, {})
    return Quote(
        symbol=symbol,
        name=_NAMES.get(symbol, symbol),
        price=float(snapshot.get("price", 0)),
        change=float(snapshot.get("change", 0)),
        change_percent=float(snapshot.get("change_percent", 0)),
        volume=snapshot.get("volume"),
        fifty_two_week_high=snapshot.get("fifty_two_week_high"),
        fifty_two_week_low=snapshot.get("fifty_two_week_low"),
        currency=str(snapshot.get("currency", _default_currency(symbol))),
        data_provider="fallback",
        is_live=False,
        as_of="2025-05-20T09:37:00+05:30",
    )


def _default_currency(symbol: str) -> str:
    if symbol.startswith("^NSE") or symbol.startswith("^BSE") or symbol.endswith(".NS"):
        return "INR"
    return "USD"

_NEWS = [
    ("india", "Indian equities open mixed as investors track earnings and RBI signals", "Market Desk"),
    ("global", "US futures steady ahead of macro data and central-bank commentary", "Global Wire"),
    ("economy", "Inflation expectations ease while energy prices remain in focus", "Eco Monitor"),
]

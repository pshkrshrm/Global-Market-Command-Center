from datetime import UTC, datetime
from random import Random

from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class YahooProvider(MarketDataProvider):
    """Deterministic placeholder provider for local development.

    TODO: Replace with licensed Yahoo-compatible data access before production use.
    """

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        quotes: list[Quote] = []
        for symbol in symbols:
            rng = Random(symbol)
            price = round(rng.uniform(80, 5500), 2)
            change = round(rng.uniform(-95, 120), 2)
            quotes.append(
                Quote(
                    symbol=symbol,
                    name=_NAMES.get(symbol, symbol),
                    price=price,
                    change=change,
                    change_percent=round((change / max(price - change, 1)) * 100, 2),
                    volume=rng.randint(100_000, 9_000_000),
                    fifty_two_week_high=round(price * rng.uniform(1.05, 1.35), 2),
                    fifty_two_week_low=round(price * rng.uniform(0.65, 0.95), 2),
                    currency="INR" if symbol.endswith(".NS") or symbol.startswith("^") else "USD",
                )
            )
        return quotes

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
}

_NEWS = [
    ("india", "Indian equities open mixed as investors track earnings and RBI signals", "Market Desk"),
    ("global", "US futures steady ahead of macro data and central-bank commentary", "Global Wire"),
    ("economy", "Inflation expectations ease while energy prices remain in focus", "Eco Monitor"),
]


import httpx

from app.core.config import settings
from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class FinnhubProvider(MarketDataProvider):
    BASE_URL = "https://finnhub.io/api/v1"

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        # TODO: Add FINNHUB_API_KEY before enabling live Finnhub requests.
        if not settings.finnhub_api_key:
            return []
        quotes: list[Quote] = []
        with httpx.Client(timeout=10) as client:
            for symbol in symbols:
                response = client.get(
                    f"{self.BASE_URL}/quote",
                    params={"symbol": symbol, "token": settings.finnhub_api_key},
                )
                response.raise_for_status()
                payload = response.json()
                quotes.append(
                    Quote(
                        symbol=symbol,
                        name=symbol,
                        price=float(payload.get("c", 0)),
                        change=float(payload.get("d", 0)),
                        change_percent=float(payload.get("dp", 0)),
                    )
                )
        return quotes

    def get_news(self, categories: list[str]) -> list[NewsItem]:
        # TODO: Add FINNHUB_API_KEY and category mapping for production news.
        return []


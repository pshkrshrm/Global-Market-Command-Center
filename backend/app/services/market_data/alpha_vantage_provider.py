import httpx

from app.core.config import settings
from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class AlphaVantageProvider(MarketDataProvider):
    BASE_URL = "https://www.alphavantage.co/query"

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        # TODO: Add ALPHA_VANTAGE_API_KEY and map provider payloads to Quote.
        if not settings.alpha_vantage_api_key:
            return []
        quotes: list[Quote] = []
        with httpx.Client(timeout=10) as client:
            for symbol in symbols:
                response = client.get(
                    self.BASE_URL,
                    params={
                        "function": "GLOBAL_QUOTE",
                        "symbol": symbol,
                        "apikey": settings.alpha_vantage_api_key,
                    },
                )
                response.raise_for_status()
                payload = response.json().get("Global Quote", {})
                if payload:
                    quotes.append(
                        Quote(
                            symbol=symbol,
                            name=symbol,
                            price=float(payload.get("05. price", 0)),
                            change=float(payload.get("09. change", 0)),
                            change_percent=float(payload.get("10. change percent", "0%").rstrip("%")),
                            volume=int(payload.get("06. volume", 0)),
                        )
                    )
        return quotes

    def get_news(self, categories: list[str]) -> list[NewsItem]:
        # TODO: Add Alpha Vantage news sentiment mapping when API key is configured.
        return []


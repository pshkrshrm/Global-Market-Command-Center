from decimal import Decimal

from app.core.config import settings
from app.schemas.market import NewsItem, Quote
from app.schemas.portfolio import HoldingOut
from app.services.market_data.alpha_vantage_provider import AlphaVantageProvider
from app.services.market_data.base_provider import MarketDataProvider
from app.services.market_data.finnhub_provider import FinnhubProvider
from app.services.market_data.yahoo_provider import YahooProvider

MARKET_SYMBOLS = ["^NSEI", "^BSESN", "^NSEBANK", "^DJI", "^IXIC", "^GSPC"]
COMMODITY_SYMBOLS = ["GC=F", "SI=F", "CL=F", "NG=F"]
CURRENCY_SYMBOLS = ["USDINR=X", "EURINR=X", "GBPINR=X", "USDEUR=X", "USDJPY=X"]
NEWS_CATEGORIES = ["india", "global", "economy"]


def get_provider() -> MarketDataProvider:
    provider = settings.market_data_provider.lower()
    if provider == "alpha_vantage":
        return AlphaVantageProvider()
    if provider == "finnhub":
        return FinnhubProvider()
    return YahooProvider()


class MarketService:
    def __init__(self, provider: MarketDataProvider | None = None) -> None:
        self.provider = provider or get_provider()

    def get_markets(self) -> list[Quote]:
        return self.provider.get_quotes(MARKET_SYMBOLS)

    def get_commodities(self) -> list[Quote]:
        return self.provider.get_quotes(COMMODITY_SYMBOLS)

    def get_currencies(self) -> list[Quote]:
        return self.provider.get_quotes(CURRENCY_SYMBOLS)

    def get_news(self) -> list[NewsItem]:
        return self.provider.get_news(NEWS_CATEGORIES)

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        return self.provider.get_quotes(symbols)

    def enrich_portfolio(self, holdings: list) -> list[HoldingOut]:
        quote_by_symbol = {quote.symbol: quote for quote in self.get_quotes([h.symbol for h in holdings])}
        enriched: list[HoldingOut] = []
        for holding in holdings:
            quote = quote_by_symbol.get(holding.symbol)
            current_price = Decimal(str(quote.price if quote else holding.average_price))
            quantity = Decimal(holding.quantity)
            average_price = Decimal(holding.average_price)
            current_value = quantity * current_price
            invested_value = quantity * average_price
            profit_loss = current_value - invested_value
            profit_loss_percent = (profit_loss / invested_value * Decimal("100")) if invested_value else Decimal("0")
            enriched.append(
                HoldingOut(
                    id=holding.id,
                    symbol=holding.symbol,
                    name=holding.name,
                    quantity=quantity,
                    average_price=average_price,
                    exchange=holding.exchange,
                    current_price=current_price,
                    current_value=current_value,
                    invested_value=invested_value,
                    profit_loss=profit_loss,
                    profit_loss_percent=profit_loss_percent,
                )
            )
        return enriched


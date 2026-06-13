from abc import ABC, abstractmethod

from app.schemas.market import NewsItem, Quote


class MarketDataProvider(ABC):
    @abstractmethod
    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        raise NotImplementedError

    @abstractmethod
    def get_news(self, categories: list[str]) -> list[NewsItem]:
        raise NotImplementedError


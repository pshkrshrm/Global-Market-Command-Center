from pydantic import BaseModel


class Quote(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    change_percent: float
    volume: int | None = None
    fifty_two_week_high: float | None = None
    fifty_two_week_low: float | None = None
    currency: str = "USD"
    data_provider: str = "unknown"
    is_live: bool = False
    as_of: str | None = None


class NewsItem(BaseModel):
    id: str
    title: str
    source: str
    category: str
    url: str
    published_at: str

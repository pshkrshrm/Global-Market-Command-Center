from pydantic import BaseModel, Field

from app.schemas.market import Quote


class WatchlistCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=32)
    name: str = Field(min_length=1, max_length=128)
    exchange: str = Field(min_length=1, max_length=32)


class WatchlistItemOut(WatchlistCreate):
    id: int
    quote: Quote | None = None

    model_config = {"from_attributes": True}


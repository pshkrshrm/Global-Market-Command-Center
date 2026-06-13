from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.watchlist import WatchlistItem
from app.schemas.watchlist import WatchlistCreate


class WatchlistRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[WatchlistItem]:
        return list(self.db.scalars(select(WatchlistItem).order_by(WatchlistItem.symbol)))

    def add(self, payload: WatchlistCreate) -> WatchlistItem:
        item = WatchlistItem(**payload.model_dump())
        self.db.add(item)
        self.db.commit()
        self.db.refresh(item)
        return item

    def remove(self, symbol: str) -> bool:
        item = self.db.scalar(select(WatchlistItem).where(WatchlistItem.symbol == symbol))
        if item is None:
            return False
        self.db.delete(item)
        self.db.commit()
        return True


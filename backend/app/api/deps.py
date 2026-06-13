from collections.abc import Generator

from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.market_data.market_service import MarketService


def get_market_service() -> MarketService:
    return MarketService()


def db_session() -> Generator[Session, None, None]:
    yield from get_db()


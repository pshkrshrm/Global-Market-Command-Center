from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_market_service
from app.repositories.watchlist_repository import WatchlistRepository
from app.schemas.watchlist import WatchlistCreate, WatchlistItemOut
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/watchlist", tags=["watchlist"])


@router.get("", response_model=list[WatchlistItemOut])
def list_watchlist(
    db: Session = Depends(db_session),
    service: MarketService = Depends(get_market_service),
) -> list[WatchlistItemOut]:
    items = WatchlistRepository(db).list()
    quotes = {quote.symbol: quote for quote in service.get_quotes([item.symbol for item in items])}
    return [WatchlistItemOut.model_validate(item).model_copy(update={"quote": quotes.get(item.symbol)}) for item in items]


@router.post("", response_model=WatchlistItemOut, status_code=status.HTTP_201_CREATED)
def add_watchlist_item(payload: WatchlistCreate, db: Session = Depends(db_session)) -> WatchlistItemOut:
    return WatchlistRepository(db).add(payload)


@router.delete("/{symbol}", status_code=status.HTTP_204_NO_CONTENT)
def remove_watchlist_item(symbol: str, db: Session = Depends(db_session)) -> None:
    removed = WatchlistRepository(db).remove(symbol)
    if not removed:
        raise HTTPException(status_code=404, detail="Watchlist symbol not found")


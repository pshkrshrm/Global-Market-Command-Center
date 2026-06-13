from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_market_service
from app.repositories.portfolio_repository import PortfolioRepository
from app.schemas.portfolio import HoldingCreate, HoldingOut
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.get("", response_model=list[HoldingOut])
def list_portfolio(
    db: Session = Depends(db_session),
    service: MarketService = Depends(get_market_service),
) -> list[HoldingOut]:
    holdings = PortfolioRepository(db).list()
    return service.enrich_portfolio(holdings)


@router.post("", response_model=HoldingOut, status_code=status.HTTP_201_CREATED)
def add_holding(
    payload: HoldingCreate,
    db: Session = Depends(db_session),
    service: MarketService = Depends(get_market_service),
) -> HoldingOut:
    holding = PortfolioRepository(db).add(payload)
    return service.enrich_portfolio([holding])[0]


@router.delete("/{holding_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_holding(holding_id: int, db: Session = Depends(db_session)) -> None:
    removed = PortfolioRepository(db).remove(holding_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Portfolio holding not found")


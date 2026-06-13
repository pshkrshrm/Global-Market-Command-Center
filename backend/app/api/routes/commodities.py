from fastapi import APIRouter, Depends

from app.api.deps import get_market_service
from app.schemas.market import Quote
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/commodities", tags=["commodities"])


@router.get("", response_model=list[Quote])
def list_commodities(service: MarketService = Depends(get_market_service)) -> list[Quote]:
    return service.get_commodities()


from fastapi import APIRouter, Depends

from app.api.deps import get_market_service
from app.schemas.market import NewsItem
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/news", tags=["news"])


@router.get("", response_model=list[NewsItem])
def list_news(service: MarketService = Depends(get_market_service)) -> list[NewsItem]:
    return service.get_news()


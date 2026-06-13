from fastapi import APIRouter

from app.api.routes import auth, commodities, currencies, markets, news, portfolio, watchlist

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(markets.router)
api_router.include_router(commodities.router)
api_router.include_router(currencies.router)
api_router.include_router(news.router)
api_router.include_router(watchlist.router)
api_router.include_router(portfolio.router)

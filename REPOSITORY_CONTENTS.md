# Global Market Command Center - Repository Contents

## .dockerignore

````
# Include any files or directories that you don't want to be copied to your
# container here (e.g., local build artifacts, temporary files, etc.).
#
# For more help, visit the .dockerignore file reference guide at
# https://docs.docker.com/go/build-context-dockerignore/

**/.DS_Store
**/__pycache__
**/.venv
**/.classpath
**/.dockerignore
**/.env
**/.git
**/.gitignore
**/.project
**/.settings
**/.toolstarget
**/.vs
**/.vscode
**/*.*proj.user
**/*.dbmdl
**/*.jfm
**/bin
**/charts
**/docker-compose*
**/compose.y*ml
**/Dockerfile*
**/node_modules
**/npm-debug.log
**/obj
**/secrets.dev.yaml
**/values.dev.yaml
LICENSE
README.md
````

## .env.example

````
PROJECT_NAME="Global Market Command Center"
ENVIRONMENT=local
API_V1_PREFIX=/api

POSTGRES_DB=gmcc
POSTGRES_USER=gmcc
POSTGRES_PASSWORD=gmcc_password
DATABASE_URL=postgresql+psycopg://gmcc:gmcc_password@postgres:5432/gmcc

REDIS_URL=redis://redis:6379/0
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# TODO: Add provider API keys before using live data.
ALPHA_VANTAGE_API_KEY=RP26F8BEG7R2E3KP
FINNHUB_API_KEY=d8mku1hr01qn30450dq0d8mku1hr01qn30450dqg
MARKET_DATA_PROVIDER=yahoo

VITE_API_BASE_URL=http://localhost:8000/api
````

## .github/workflows/ci.yml

````yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Install backend dependencies
        working-directory: backend
        run: pip install -r requirements.txt
      - name: Lint backend
        working-directory: backend
        run: ruff check app tests
      - name: Test backend
        working-directory: backend
        run: pytest

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - name: Install frontend dependencies
        working-directory: frontend
        run: npm install
      - name: Lint frontend
        working-directory: frontend
        run: npm run lint
      - name: Test frontend
        working-directory: frontend
        run: npm test -- --run
      - name: Build frontend
        working-directory: frontend
        run: npm run build
````

## .gitignore

````
.env
.venv/
__pycache__/
.pytest_cache/
.mypy_cache/
.ruff_cache/
node_modules/
dist/
coverage/
.DS_Store
*.pyc
*.log
postgres-data/
redis-data/
````

## backend/app/__init__.py

````python

````

## backend/app/api/__init__.py

````python

````

## backend/app/api/deps.py

````python
from collections.abc import Generator

from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.market_data.market_service import MarketService


def get_market_service() -> MarketService:
    return MarketService()


def db_session() -> Generator[Session, None, None]:
    yield from get_db()
````

## backend/app/api/router.py

````python
from fastapi import APIRouter

from app.api.routes import commodities, currencies, markets, news, portfolio, watchlist

api_router = APIRouter()
api_router.include_router(markets.router)
api_router.include_router(commodities.router)
api_router.include_router(currencies.router)
api_router.include_router(news.router)
api_router.include_router(watchlist.router)
api_router.include_router(portfolio.router)
````

## backend/app/api/routes/__init__.py

````python

````

## backend/app/api/routes/commodities.py

````python
from fastapi import APIRouter, Depends

from app.api.deps import get_market_service
from app.schemas.market import Quote
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/commodities", tags=["commodities"])


@router.get("", response_model=list[Quote])
def list_commodities(service: MarketService = Depends(get_market_service)) -> list[Quote]:
    return service.get_commodities()
````

## backend/app/api/routes/currencies.py

````python
from fastapi import APIRouter, Depends

from app.api.deps import get_market_service
from app.schemas.market import Quote
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/currencies", tags=["currencies"])


@router.get("", response_model=list[Quote])
def list_currencies(service: MarketService = Depends(get_market_service)) -> list[Quote]:
    return service.get_currencies()
````

## backend/app/api/routes/markets.py

````python
from fastapi import APIRouter, Depends

from app.api.deps import get_market_service
from app.schemas.market import Quote
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/markets", tags=["markets"])


@router.get("", response_model=list[Quote])
def list_markets(service: MarketService = Depends(get_market_service)) -> list[Quote]:
    return service.get_markets()
````

## backend/app/api/routes/news.py

````python
from fastapi import APIRouter, Depends

from app.api.deps import get_market_service
from app.schemas.market import NewsItem
from app.services.market_data.market_service import MarketService

router = APIRouter(prefix="/news", tags=["news"])


@router.get("", response_model=list[NewsItem])
def list_news(service: MarketService = Depends(get_market_service)) -> list[NewsItem]:
    return service.get_news()
````

## backend/app/api/routes/portfolio.py

````python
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
````

## backend/app/api/routes/watchlist.py

````python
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
````

## backend/app/core/__init__.py

````python

````

## backend/app/core/config.py

````python
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    project_name: str = "Global Market Command Center"
    environment: str = "local"
    api_v1_prefix: str = "/api"
    database_url: str = "postgresql+psycopg://gmcc:gmcc_password@localhost:5432/gmcc"
    redis_url: str = "redis://localhost:6379/0"
    cors_origins_raw: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="CORS_ORIGINS",
    )
    alpha_vantage_api_key: str | None = None
    finnhub_api_key: str | None = None
    market_data_provider: str = "yahoo"
    cache_ttl_seconds: int = 60

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
````

## backend/app/db/__init__.py

````python

````

## backend/app/db/session.py

````python
from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    pass


engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
````

## backend/app/main.py

````python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.project_name,
        version="0.1.0",
        description="Global and Indian market dashboard API for retail investors.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix=settings.api_v1_prefix)

    @app.get("/health", tags=["health"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
````

## backend/app/models/__init__.py

````python
from app.models.portfolio import PortfolioHolding
from app.models.watchlist import WatchlistItem

__all__ = ["PortfolioHolding", "WatchlistItem"]
````

## backend/app/models/portfolio.py

````python
from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, Integer, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class PortfolioHolding(Base):
    __tablename__ = "portfolio_holdings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    symbol: Mapped[str] = mapped_column(String(32), index=True)
    name: Mapped[str] = mapped_column(String(128))
    quantity: Mapped[Decimal] = mapped_column(Numeric(18, 4))
    average_price: Mapped[Decimal] = mapped_column(Numeric(18, 4))
    exchange: Mapped[str] = mapped_column(String(32))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
````

## backend/app/models/watchlist.py

````python
from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class WatchlistItem(Base):
    __tablename__ = "watchlist_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    symbol: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(128))
    exchange: Mapped[str] = mapped_column(String(32))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
````

## backend/app/repositories/__init__.py

````python

````

## backend/app/repositories/portfolio_repository.py

````python
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.portfolio import PortfolioHolding
from app.schemas.portfolio import HoldingCreate


class PortfolioRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[PortfolioHolding]:
        return list(self.db.scalars(select(PortfolioHolding).order_by(PortfolioHolding.symbol)))

    def add(self, payload: HoldingCreate) -> PortfolioHolding:
        holding = PortfolioHolding(**payload.model_dump())
        self.db.add(holding)
        self.db.commit()
        self.db.refresh(holding)
        return holding

    def remove(self, holding_id: int) -> bool:
        holding = self.db.get(PortfolioHolding, holding_id)
        if holding is None:
            return False
        self.db.delete(holding)
        self.db.commit()
        return True
````

## backend/app/repositories/watchlist_repository.py

````python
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
````

## backend/app/schemas/__init__.py

````python

````

## backend/app/schemas/market.py

````python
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


class NewsItem(BaseModel):
    id: str
    title: str
    source: str
    category: str
    url: str
    published_at: str
````

## backend/app/schemas/portfolio.py

````python
from decimal import Decimal

from pydantic import BaseModel, Field


class HoldingCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=32)
    name: str = Field(min_length=1, max_length=128)
    quantity: Decimal = Field(gt=0)
    average_price: Decimal = Field(gt=0)
    exchange: str = Field(min_length=1, max_length=32)


class HoldingOut(HoldingCreate):
    id: int
    current_price: Decimal
    current_value: Decimal
    invested_value: Decimal
    profit_loss: Decimal
    profit_loss_percent: Decimal

    model_config = {"from_attributes": True}
````

## backend/app/schemas/watchlist.py

````python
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
````

## backend/app/services/__init__.py

````python

````

## backend/app/services/cache.py

````python
import json
from collections.abc import Callable
from typing import TypeVar

from redis import Redis

from app.core.config import settings

T = TypeVar("T")


class CacheService:
    def __init__(self) -> None:
        self.client = Redis.from_url(settings.redis_url, decode_responses=True)

    def get_or_set(self, key: str, factory: Callable[[], T], ttl: int | None = None) -> T:
        cached = self.client.get(key)
        if cached:
            return json.loads(cached)
        value = factory()
        self.client.setex(key, ttl or settings.cache_ttl_seconds, json.dumps(value))
        return value
````

## backend/app/services/market_data/__init__.py

````python

````

## backend/app/services/market_data/alpha_vantage_provider.py

````python
import httpx

from app.core.config import settings
from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class AlphaVantageProvider(MarketDataProvider):
    BASE_URL = "https://www.alphavantage.co/query"

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        # TODO: Add ALPHA_VANTAGE_API_KEY and map provider payloads to Quote.
        if not settings.alpha_vantage_api_key:
            return []
        quotes: list[Quote] = []
        with httpx.Client(timeout=10) as client:
            for symbol in symbols:
                response = client.get(
                    self.BASE_URL,
                    params={
                        "function": "GLOBAL_QUOTE",
                        "symbol": symbol,
                        "apikey": settings.alpha_vantage_api_key,
                    },
                )
                response.raise_for_status()
                payload = response.json().get("Global Quote", {})
                if payload:
                    quotes.append(
                        Quote(
                            symbol=symbol,
                            name=symbol,
                            price=float(payload.get("05. price", 0)),
                            change=float(payload.get("09. change", 0)),
                            change_percent=float(payload.get("10. change percent", "0%").rstrip("%")),
                            volume=int(payload.get("06. volume", 0)),
                        )
                    )
        return quotes

    def get_news(self, categories: list[str]) -> list[NewsItem]:
        # TODO: Add Alpha Vantage news sentiment mapping when API key is configured.
        return []
````

## backend/app/services/market_data/base_provider.py

````python
from abc import ABC, abstractmethod

from app.schemas.market import NewsItem, Quote


class MarketDataProvider(ABC):
    @abstractmethod
    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        raise NotImplementedError

    @abstractmethod
    def get_news(self, categories: list[str]) -> list[NewsItem]:
        raise NotImplementedError
````

## backend/app/services/market_data/finnhub_provider.py

````python
import httpx

from app.core.config import settings
from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class FinnhubProvider(MarketDataProvider):
    BASE_URL = "https://finnhub.io/api/v1"

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        # TODO: Add FINNHUB_API_KEY before enabling live Finnhub requests.
        if not settings.finnhub_api_key:
            return []
        quotes: list[Quote] = []
        with httpx.Client(timeout=10) as client:
            for symbol in symbols:
                response = client.get(
                    f"{self.BASE_URL}/quote",
                    params={"symbol": symbol, "token": settings.finnhub_api_key},
                )
                response.raise_for_status()
                payload = response.json()
                quotes.append(
                    Quote(
                        symbol=symbol,
                        name=symbol,
                        price=float(payload.get("c", 0)),
                        change=float(payload.get("d", 0)),
                        change_percent=float(payload.get("dp", 0)),
                    )
                )
        return quotes

    def get_news(self, categories: list[str]) -> list[NewsItem]:
        # TODO: Add FINNHUB_API_KEY and category mapping for production news.
        return []
````

## backend/app/services/market_data/market_service.py

````python
from decimal import Decimal

from app.core.config import settings
from app.schemas.market import NewsItem, Quote
from app.schemas.portfolio import HoldingOut
from app.services.market_data.alpha_vantage_provider import AlphaVantageProvider
from app.services.market_data.base_provider import MarketDataProvider
from app.services.market_data.finnhub_provider import FinnhubProvider
from app.services.market_data.yahoo_provider import YahooProvider

MARKET_SYMBOLS = ["^NSEI", "^BSESN", "^NSEBANK", "^DJI", "^IXIC", "^GSPC"]
COMMODITY_SYMBOLS = ["GC=F", "SI=F", "CL=F", "NG=F"]
CURRENCY_SYMBOLS = ["USDINR=X", "EURINR=X", "GBPINR=X", "USDEUR=X", "USDJPY=X"]
NEWS_CATEGORIES = ["india", "global", "economy"]


def get_provider() -> MarketDataProvider:
    provider = settings.market_data_provider.lower()
    if provider == "alpha_vantage":
        return AlphaVantageProvider()
    if provider == "finnhub":
        return FinnhubProvider()
    return YahooProvider()


class MarketService:
    def __init__(self, provider: MarketDataProvider | None = None) -> None:
        self.provider = provider or get_provider()

    def get_markets(self) -> list[Quote]:
        return self.provider.get_quotes(MARKET_SYMBOLS)

    def get_commodities(self) -> list[Quote]:
        return self.provider.get_quotes(COMMODITY_SYMBOLS)

    def get_currencies(self) -> list[Quote]:
        return self.provider.get_quotes(CURRENCY_SYMBOLS)

    def get_news(self) -> list[NewsItem]:
        return self.provider.get_news(NEWS_CATEGORIES)

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        return self.provider.get_quotes(symbols)

    def enrich_portfolio(self, holdings: list) -> list[HoldingOut]:
        quote_by_symbol = {quote.symbol: quote for quote in self.get_quotes([h.symbol for h in holdings])}
        enriched: list[HoldingOut] = []
        for holding in holdings:
            quote = quote_by_symbol.get(holding.symbol)
            current_price = Decimal(str(quote.price if quote else holding.average_price))
            quantity = Decimal(holding.quantity)
            average_price = Decimal(holding.average_price)
            current_value = quantity * current_price
            invested_value = quantity * average_price
            profit_loss = current_value - invested_value
            profit_loss_percent = (profit_loss / invested_value * Decimal("100")) if invested_value else Decimal("0")
            enriched.append(
                HoldingOut(
                    id=holding.id,
                    symbol=holding.symbol,
                    name=holding.name,
                    quantity=quantity,
                    average_price=average_price,
                    exchange=holding.exchange,
                    current_price=current_price,
                    current_value=current_value,
                    invested_value=invested_value,
                    profit_loss=profit_loss,
                    profit_loss_percent=profit_loss_percent,
                )
            )
        return enriched
````

## backend/app/services/market_data/yahoo_provider.py

````python
from datetime import UTC, datetime
from random import Random

from app.schemas.market import NewsItem, Quote
from app.services.market_data.base_provider import MarketDataProvider


class YahooProvider(MarketDataProvider):
    """Deterministic placeholder provider for local development.

    TODO: Replace with licensed Yahoo-compatible data access before production use.
    """

    def get_quotes(self, symbols: list[str]) -> list[Quote]:
        quotes: list[Quote] = []
        for symbol in symbols:
            rng = Random(symbol)
            price = round(rng.uniform(80, 5500), 2)
            change = round(rng.uniform(-95, 120), 2)
            quotes.append(
                Quote(
                    symbol=symbol,
                    name=_NAMES.get(symbol, symbol),
                    price=price,
                    change=change,
                    change_percent=round((change / max(price - change, 1)) * 100, 2),
                    volume=rng.randint(100_000, 9_000_000),
                    fifty_two_week_high=round(price * rng.uniform(1.05, 1.35), 2),
                    fifty_two_week_low=round(price * rng.uniform(0.65, 0.95), 2),
                    currency="INR" if symbol.endswith(".NS") or symbol.startswith("^") else "USD",
                )
            )
        return quotes

    def get_news(self, categories: list[str]) -> list[NewsItem]:
        now = datetime.now(UTC).isoformat()
        return [
            NewsItem(
                id=f"{category}-{index}",
                title=title,
                source=source,
                category=category,
                url="https://example.com/market-news",
                published_at=now,
            )
            for index, (category, title, source) in enumerate(_NEWS)
            if category in categories
        ]


_NAMES = {
    "^NSEI": "NIFTY 50",
    "^BSESN": "SENSEX",
    "^NSEBANK": "BANK NIFTY",
    "^DJI": "Dow Jones",
    "^IXIC": "NASDAQ",
    "^GSPC": "S&P 500",
    "GC=F": "Gold",
    "SI=F": "Silver",
    "CL=F": "Crude Oil",
    "NG=F": "Natural Gas",
    "USDINR=X": "USD/INR",
    "EURINR=X": "EUR/INR",
    "GBPINR=X": "GBP/INR",
    "USDEUR=X": "USD/EUR",
    "USDJPY=X": "USD/JPY",
}

_NEWS = [
    ("india", "Indian equities open mixed as investors track earnings and RBI signals", "Market Desk"),
    ("global", "US futures steady ahead of macro data and central-bank commentary", "Global Wire"),
    ("economy", "Inflation expectations ease while energy prices remain in focus", "Eco Monitor"),
]
````

## backend/Dockerfile

````
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
````

## backend/pyproject.toml

````toml
[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]

[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B"]
````

## backend/requirements.txt

````
fastapi==0.115.6
uvicorn[standard]==0.34.0
pydantic==2.10.4
pydantic-settings==2.7.1
SQLAlchemy==2.0.36
psycopg[binary]==3.2.3
redis==5.2.1
httpx==0.28.1
python-dotenv==1.0.1
pytest==8.3.4
pytest-asyncio==0.25.2
ruff==0.9.2
````

## backend/tests/conftest.py

````python
from fastapi.testclient import TestClient

from app.main import create_app


def test_client() -> TestClient:
    return TestClient(create_app())
````

## backend/tests/test_markets.py

````python
from fastapi.testclient import TestClient

from app.main import create_app


def test_markets_endpoint_returns_required_indices() -> None:
    client = TestClient(create_app())
    response = client.get("/api/markets")
    assert response.status_code == 200
    symbols = {item["symbol"] for item in response.json()}
    assert {"^NSEI", "^BSESN", "^NSEBANK", "^DJI", "^IXIC", "^GSPC"}.issubset(symbols)
````

## docker-compose.yml

````yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-gmcc}
      POSTGRES_USER: ${POSTGRES_USER:-gmcc}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-gmcc_password}
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./seed/seed.sql:/docker-entrypoint-initdb.d/001_seed.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
    environment:
      PROJECT_NAME: ${PROJECT_NAME:-Global Market Command Center}
      ENVIRONMENT: ${ENVIRONMENT:-local}
      API_V1_PREFIX: ${API_V1_PREFIX:-/api}
      CORS_ORIGINS: ${CORS_ORIGINS:-http://localhost:5173,http://127.0.0.1:5173}
      DATABASE_URL: postgresql+psycopg://gmcc:gmcc_password@postgres:5432/gmcc
      REDIS_URL: redis://redis:6379/0
      MARKET_DATA_PROVIDER: ${MARKET_DATA_PROVIDER:-yahoo}
      ALPHA_VANTAGE_API_KEY: ${ALPHA_VANTAGE_API_KEY:-}
      FINNHUB_API_KEY: ${FINNHUB_API_KEY:-}
    ports:
      - "8000:8000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_BASE_URL: ${VITE_API_BASE_URL:-http://localhost:8000/api}
    ports:
      - "5173:80"
    depends_on:
      - backend

volumes:
  postgres-data:
  redis-data:
````

## Dockerfile

````
# syntax=docker/dockerfile:1

# Comments are provided throughout this file to help you get started.
# If you need more help, visit the Dockerfile reference guide at
# https://docs.docker.com/go/dockerfile-reference/

# Want to help us make this template better? Share your feedback here: https://forms.gle/ybq9Krt8jtBL3iCk7

################################################################################
# Pick a base image to serve as the foundation for the other build stages in
# this file.
#
# For illustrative purposes, the following FROM command
# is using the alpine image (see https://hub.docker.com/_/alpine).
# By specifying the "latest" tag, it will also use whatever happens to be the
# most recent version of that image when you build your Dockerfile.
# If reproducibility is important, consider using a versioned tag
# (e.g., alpine:3.17.2) or SHA (e.g., alpine@sha256:c41ab5c992deb4fe7e5da09f67a8804a46bd0592bfdf0b1847dde0e0889d2bff).
FROM alpine:latest as base

################################################################################
# Create a stage for building/compiling the application.
#
# The following commands will leverage the "base" stage above to generate
# a "hello world" script and make it executable, but for a real application, you
# would issue a RUN command for your application's build process to generate the
# executable. For language-specific examples, take a look at the Dockerfiles in
# the Awesome Compose repository: https://github.com/docker/awesome-compose
FROM base as build
RUN echo -e '#!/bin/sh\n\
echo Hello world from $(whoami)! In order to get your application running in a container, take a look at the comments in the Dockerfile to get started.'\
> /bin/hello.sh
RUN chmod +x /bin/hello.sh

################################################################################
# Create a final stage for running your application.
#
# The following commands copy the output from the "build" stage above and tell
# the container runtime to execute it when the image is run. Ideally this stage
# contains the minimal runtime dependencies for the application as to produce
# the smallest image possible. This often means using a different and smaller
# image than the one used for building the application, but for illustrative
# purposes the "base" image is used here.
FROM base AS final

# Create a non-privileged user that the app will run under.
# See https://docs.docker.com/go/dockerfile-user-best-practices/
ARG UID=10001
RUN adduser \
    --disabled-password \
    --gecos "" \
    --home "/nonexistent" \
    --shell "/sbin/nologin" \
    --no-create-home \
    --uid "${UID}" \
    appuser
USER appuser

# Copy the executable from the "build" stage.
COPY --from=build /bin/hello.sh /bin/

# What the container should run when it is started.
ENTRYPOINT [ "/bin/hello.sh" ]
````

## frontend/Dockerfile

````
FROM node:22-alpine AS build

WORKDIR /app
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
````

## frontend/eslint.config.js

````js
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }]
    }
  }
);
````

## frontend/index.html

````html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Global Market Command Center</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
````

## frontend/nginx.conf

````
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
````

## frontend/package.json

````json
{
  "name": "global-market-command-center",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "test": "vitest"
  },
  "overrides": {
    "vite": "5.4.11"
  },
  "dependencies": {
    "@vitejs/plugin-react": "4.3.4",
    "axios": "1.7.9",
    "lucide-react": "0.469.0",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-router-dom": "7.1.1",
    "recharts": "2.15.0"
  },
  "devDependencies": {
    "@eslint/js": "9.17.0",
    "@testing-library/jest-dom": "6.6.3",
    "@testing-library/react": "16.1.0",
    "@types/react": "18.3.18",
    "@types/react-dom": "18.3.5",
    "autoprefixer": "10.4.20",
    "eslint": "9.17.0",
    "eslint-plugin-react-hooks": "5.1.0",
    "eslint-plugin-react-refresh": "0.4.16",
    "jsdom": "25.0.1",
    "postcss": "8.4.49",
    "tailwindcss": "3.4.17",
    "typescript": "~5.6.3",
    "typescript-eslint": "8.19.1",
    "vite": "5.4.11",
    "vitest": "2.1.8"
  }
}
````

## frontend/postcss.config.js

````js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
````

## frontend/src/App.test.tsx

````tsx
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { Settings } from "./pages/Settings";

describe("App", () => {
  it("renders the command center shell", () => {
    const router = createMemoryRouter([
      {
        path: "/",
        element: <App />,
        children: [{ index: true, element: <Settings /> }]
      }
    ]);

    render(<RouterProvider router={router} />);
    expect(screen.getByText("Global Market Command Center")).toBeInTheDocument();
  });
});
````

## frontend/src/App.tsx

````tsx
import { BarChart3, BriefcaseBusiness, Gauge, Settings as SettingsIcon } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const nav = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/markets", label: "Markets", icon: BarChart3 },
  { to: "/portfolio", label: "Portfolio", icon: BriefcaseBusiness },
  { to: "/settings", label: "Settings", icon: SettingsIcon }
];

export function App() {
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Retail Investor</p>
          <h1 className="mt-1 text-xl font-semibold text-ink">Global Market Command Center</h1>
        </div>
        <nav className="space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
````

## frontend/src/components/MarketChart.tsx

````tsx
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Quote } from "../types";

type Props = {
  data: Quote[];
};

export function MarketChart({ data }: Props) {
  return (
    <div className="h-72 rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="change_percent" fill="#2563eb" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
````

## frontend/src/components/QuoteCard.tsx

````tsx
import type { Quote } from "../types";

type Props = {
  quote: Quote;
};

export function QuoteCard({ quote }: Props) {
  const positive = quote.change >= 0;
  return (
    <article className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{quote.name}</p>
          <p className="text-xs text-slate-500">{quote.symbol}</p>
        </div>
        <span className={`text-xs font-semibold ${positive ? "text-rise" : "text-fall"}`}>
          {positive ? "+" : ""}
          {quote.change_percent.toFixed(2)}%
        </span>
      </div>
      <p className="mt-4 text-2xl font-semibold text-ink">
        {quote.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </p>
      <p className={`mt-1 text-sm ${positive ? "text-rise" : "text-fall"}`}>
        {positive ? "+" : ""}
        {quote.change.toFixed(2)} {quote.currency}
      </p>
    </article>
  );
}
````

## frontend/src/components/QuoteGrid.tsx

````tsx
import type { Quote } from "../types";
import { QuoteCard } from "./QuoteCard";

type Props = {
  quotes: Quote[];
};

export function QuoteGrid({ quotes }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {quotes.map((quote) => (
        <QuoteCard key={quote.symbol} quote={quote} />
      ))}
    </div>
  );
}
````

## frontend/src/components/SectionHeader.tsx

````tsx
type Props = {
  title: string;
  subtitle?: string;
};

export function SectionHeader({ title, subtitle }: Props) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
    </div>
  );
}
````

## frontend/src/hooks/useApi.ts

````ts
import { useEffect, useState } from "react";

export function useApi<T>(loader: () => Promise<T>, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loader()
      .then((value) => {
        if (mounted) setData(value);
      })
      .catch((err: unknown) => {
        if (mounted) setError(err instanceof Error ? err.message : "Request failed");
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [loader]);

  return { data, isLoading, error };
}
````

## frontend/src/lib/api.ts

````ts
import axios from "axios";
import type { Holding, NewsItem, Quote, WatchlistItem } from "../types";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api"
});

export async function getMarkets() {
  return (await api.get<Quote[]>("/markets")).data;
}

export async function getCommodities() {
  return (await api.get<Quote[]>("/commodities")).data;
}

export async function getCurrencies() {
  return (await api.get<Quote[]>("/currencies")).data;
}

export async function getNews() {
  return (await api.get<NewsItem[]>("/news")).data;
}

export async function getWatchlist() {
  return (await api.get<WatchlistItem[]>("/watchlist")).data;
}

export async function getPortfolio() {
  return (await api.get<Holding[]>("/portfolio")).data;
}
````

## frontend/src/main.tsx

````tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { App } from "./App";
import { Dashboard } from "./pages/Dashboard";
import { Markets } from "./pages/Markets";
import { Portfolio } from "./pages/Portfolio";
import { Settings } from "./pages/Settings";
import "./styles.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "markets", element: <Markets /> },
      { path: "portfolio", element: <Portfolio /> },
      { path: "settings", element: <Settings /> }
    ]
  }
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
````

## frontend/src/pages/Dashboard.tsx

````tsx
import { useCallback } from "react";
import { getCommodities, getCurrencies, getMarkets, getNews } from "../lib/api";
import { useApi } from "../hooks/useApi";
import { MarketChart } from "../components/MarketChart";
import { QuoteGrid } from "../components/QuoteGrid";
import { SectionHeader } from "../components/SectionHeader";

export function Dashboard() {
  const markets = useApi(useCallback(getMarkets, []), []);
  const commodities = useApi(useCallback(getCommodities, []), []);
  const currencies = useApi(useCallback(getCurrencies, []), []);
  const news = useApi(useCallback(getNews, []), []);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium text-slate-500">Live workspace</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">Global Market Command Center</h1>
      </header>

      <section>
        <SectionHeader title="Market Overview" subtitle="Indian and US index snapshot" />
        <QuoteGrid quotes={markets.data} />
      </section>

      <section>
        <SectionHeader title="Daily Momentum" subtitle="Percent change across tracked indices" />
        <MarketChart data={markets.data} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div>
          <SectionHeader title="Commodities" />
          <QuoteGrid quotes={commodities.data} />
        </div>
        <div>
          <SectionHeader title="Currencies" />
          <QuoteGrid quotes={currencies.data} />
        </div>
      </section>

      <section>
        <SectionHeader title="News Feed" />
        <div className="grid gap-3">
          {news.data.map((item) => (
            <a key={item.id} href={item.url} className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">{item.category}</p>
              <h3 className="mt-1 font-semibold text-ink">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{item.source}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
````

## frontend/src/pages/Markets.tsx

````tsx
import { useCallback } from "react";
import { getCommodities, getCurrencies, getMarkets, getWatchlist } from "../lib/api";
import { useApi } from "../hooks/useApi";
import { QuoteGrid } from "../components/QuoteGrid";
import { SectionHeader } from "../components/SectionHeader";

export function Markets() {
  const markets = useApi(useCallback(getMarkets, []), []);
  const commodities = useApi(useCallback(getCommodities, []), []);
  const currencies = useApi(useCallback(getCurrencies, []), []);
  const watchlist = useApi(useCallback(getWatchlist, []), []);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-ink">Markets</h1>
        <p className="mt-1 text-sm text-slate-500">Indices, commodities, currencies, and personal watchlist.</p>
      </header>

      <section>
        <SectionHeader title="Market Overview" />
        <QuoteGrid quotes={markets.data} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div>
          <SectionHeader title="Commodities" />
          <QuoteGrid quotes={commodities.data} />
        </div>
        <div>
          <SectionHeader title="Currency Markets" />
          <QuoteGrid quotes={currencies.data} />
        </div>
      </section>

      <section>
        <SectionHeader title="Watchlist" subtitle="Add and remove symbols through the REST API or future UI controls." />
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Daily Change</th>
                <th className="px-4 py-3">Volume</th>
                <th className="px-4 py-3">52W High</th>
                <th className="px-4 py-3">52W Low</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {watchlist.data.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-ink">{item.symbol}</td>
                  <td className="px-4 py-3">{item.quote?.price.toFixed(2) ?? "-"}</td>
                  <td className="px-4 py-3">{item.quote?.change_percent.toFixed(2) ?? "-"}%</td>
                  <td className="px-4 py-3">{item.quote?.volume?.toLocaleString() ?? "-"}</td>
                  <td className="px-4 py-3">{item.quote?.fifty_two_week_high?.toFixed(2) ?? "-"}</td>
                  <td className="px-4 py-3">{item.quote?.fifty_two_week_low?.toFixed(2) ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
````

## frontend/src/pages/Portfolio.tsx

````tsx
import { useCallback } from "react";
import { getPortfolio } from "../lib/api";
import { useApi } from "../hooks/useApi";
import { SectionHeader } from "../components/SectionHeader";

export function Portfolio() {
  const portfolio = useApi(useCallback(getPortfolio, []), []);
  const totalValue = portfolio.data.reduce((sum, item) => sum + Number(item.current_value), 0);
  const totalPnL = portfolio.data.reduce((sum, item) => sum + Number(item.profit_loss), 0);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-ink">Portfolio</h1>
        <p className="mt-1 text-sm text-slate-500">Manual holdings with current value and P/L calculations.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Current Value</p>
          <p className="mt-2 text-2xl font-semibold text-ink">{totalValue.toLocaleString()}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Profit / Loss</p>
          <p className={`mt-2 text-2xl font-semibold ${totalPnL >= 0 ? "text-rise" : "text-fall"}`}>
            {totalPnL.toLocaleString()}
          </p>
        </div>
      </div>

      <section>
        <SectionHeader title="Holdings" />
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Avg</th>
                <th className="px-4 py-3">Current</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">P/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {portfolio.data.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-ink">{item.symbol}</td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3">{Number(item.average_price).toFixed(2)}</td>
                  <td className="px-4 py-3">{Number(item.current_price).toFixed(2)}</td>
                  <td className="px-4 py-3">{Number(item.current_value).toLocaleString()}</td>
                  <td className={`px-4 py-3 ${Number(item.profit_loss) >= 0 ? "text-rise" : "text-fall"}`}>
                    {Number(item.profit_loss).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
````

## frontend/src/pages/Settings.tsx

````tsx
import { ServerCog } from "lucide-react";

export function Settings() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-ink">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Provider and deployment configuration.</p>
      </header>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <ServerCog className="h-5 w-5 text-slate-700" />
          <h2 className="font-semibold text-ink">Market Data Provider</h2>
        </div>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Active provider</dt>
            <dd className="mt-1 font-medium text-ink">Yahoo placeholder</dd>
          </div>
          <div>
            <dt className="text-slate-500">Configuration</dt>
            <dd className="mt-1 font-medium text-ink">Set MARKET_DATA_PROVIDER in environment</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
````

## frontend/src/styles.css

````css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  background: #f7f8fb;
  color: #111827;
}

button,
input,
select {
  font: inherit;
}
````

## frontend/src/test/setup.ts

````ts
import "@testing-library/jest-dom/vitest";
````

## frontend/src/types.ts

````ts
export type Quote = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  change_percent: number;
  volume?: number;
  fifty_two_week_high?: number;
  fifty_two_week_low?: number;
  currency: string;
};

export type NewsItem = {
  id: string;
  title: string;
  source: string;
  category: string;
  url: string;
  published_at: string;
};

export type WatchlistItem = {
  id: number;
  symbol: string;
  name: string;
  exchange: string;
  quote?: Quote;
};

export type Holding = {
  id: number;
  symbol: string;
  name: string;
  quantity: string;
  average_price: string;
  exchange: string;
  current_price: string;
  current_value: string;
  invested_value: string;
  profit_loss: string;
  profit_loss_percent: string;
};
````

## frontend/src/vite-env.d.ts

````ts
/// <reference types="vite/client" />
````

## frontend/tailwind.config.js

````js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        rise: "#0f9f6e",
        fall: "#dc2626"
      }
    }
  },
  plugins: []
};
````

## frontend/tsconfig.app.json

````json
{
  "compilerOptions": {
    "composite": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
````

## frontend/tsconfig.json

````json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
````

## frontend/tsconfig.node.json

````json
{
  "compilerOptions": {
    "composite": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true
  },
  "include": ["vite.config.ts"]
}
````

## frontend/vite.config.ts

````ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts"
  }
});
````

## README.Docker.md

````markdown
### Building and running your application

When you're ready, start your application by running:
`docker compose up --build`.

### Deploying your application to the cloud

First, build your image, e.g.: `docker build -t myapp .`.
If your cloud uses a different CPU architecture than your development
machine (e.g., you are on a Mac M1 and your cloud provider is amd64),
you'll want to build the image for that platform, e.g.:
`docker build --platform=linux/amd64 -t myapp .`.

Then, push it to your registry, e.g. `docker push myregistry.com/myapp`.

Consult Docker's [getting started](https://docs.docker.com/go/get-started-sharing/)
docs for more detail on building and pushing.
````

## README.md

````markdown
# Global Market Command Center

A production-oriented full-stack dashboard for retail investors to track Indian markets, global markets, commodities, currencies, market news, watchlists, and portfolios from one interface.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts
- Backend: FastAPI, SQLAlchemy, Pydantic
- Database: PostgreSQL
- Cache: Redis
- Infrastructure: Docker Compose, AWS ECS-friendly container boundaries

## Architecture

```text
backend/app
  api/          FastAPI routers and request boundaries
  core/         settings and infrastructure configuration
  db/           database engine/session wiring
  models/       SQLAlchemy persistence models
  schemas/      API schemas
  repositories/ persistence access layer
  services/     business logic and provider orchestration
```

Market providers live in `backend/app/services/market_data/`:

- `base_provider.py`
- `alpha_vantage_provider.py`
- `finnhub_provider.py`
- `yahoo_provider.py`
- `market_service.py`

Providers implement a shared interface so Alpha Vantage, Finnhub, Yahoo, or future AWS-hosted data adapters can be swapped without changing API routes.

## Quick Start

```bash
cp .env.example .env
docker compose up --build
```

Open:

- Frontend: http://localhost:5173
- Backend docs: http://localhost:8000/docs

## Environment Variables

See `.env.example`. API keys are intentionally empty.

```bash
# TODO: Add provider API keys before using live data.
ALPHA_VANTAGE_API_KEY=
FINNHUB_API_KEY=
MARKET_DATA_PROVIDER=yahoo
```

## API Routes

- `GET /api/markets`
- `GET /api/commodities`
- `GET /api/currencies`
- `GET /api/news`
- `GET /api/watchlist`
- `POST /api/watchlist`
- `DELETE /api/watchlist/{symbol}`
- `GET /api/portfolio`
- `POST /api/portfolio`
- `DELETE /api/portfolio/{holding_id}`

## Development

Backend:

```bash
cd backend
python -m venv .venv
. .venv/Scripts/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
pytest

cd frontend
npm test
```

## AWS ECS Notes

The Dockerfiles keep the API and UI deployable as separate services behind an ALB. PostgreSQL and Redis should be replaced with managed AWS services such as Amazon RDS for PostgreSQL and ElastiCache for Redis. Store API keys and database credentials in AWS Secrets Manager or SSM Parameter Store.
````

## seed/seed.sql

````sql
CREATE TABLE IF NOT EXISTS watchlist_items (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(32) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    exchange VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_holdings (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(32) NOT NULL,
    name VARCHAR(128) NOT NULL,
    quantity NUMERIC(18, 4) NOT NULL,
    average_price NUMERIC(18, 4) NOT NULL,
    exchange VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO watchlist_items (symbol, name, exchange) VALUES
('RELIANCE.NS', 'Reliance Industries', 'NSE'),
('TCS.NS', 'Tata Consultancy Services', 'NSE'),
('INFY.NS', 'Infosys', 'NSE'),
('AAPL', 'Apple Inc.', 'NASDAQ')
ON CONFLICT (symbol) DO NOTHING;

INSERT INTO portfolio_holdings (symbol, name, quantity, average_price, exchange) VALUES
('RELIANCE.NS', 'Reliance Industries', 10, 2850.00, 'NSE'),
('INFY.NS', 'Infosys', 15, 1420.00, 'NSE'),
('MSFT', 'Microsoft Corporation', 3, 410.00, 'NASDAQ');
````


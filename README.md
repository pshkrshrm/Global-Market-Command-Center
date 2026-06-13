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


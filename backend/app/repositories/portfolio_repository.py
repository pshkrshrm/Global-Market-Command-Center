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


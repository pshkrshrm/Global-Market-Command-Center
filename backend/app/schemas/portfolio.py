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


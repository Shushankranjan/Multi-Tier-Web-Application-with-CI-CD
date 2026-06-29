"""Pydantic schemas for request / response validation."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ItemCreate(BaseModel):
    """Schema for creating a new item."""

    name: str
    description: str | None = None


class ItemResponse(BaseModel):
    """Schema for returning an item to the client."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    created_at: datetime

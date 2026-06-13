from fastapi.testclient import TestClient

from app.main import create_app


def test_markets_endpoint_returns_required_indices() -> None:
    client = TestClient(create_app())
    response = client.get("/api/markets")
    assert response.status_code == 200
    symbols = {item["symbol"] for item in response.json()}
    assert {"^NSEI", "^BSESN", "^NSEBANK", "^DJI", "^IXIC", "^GSPC"}.issubset(symbols)


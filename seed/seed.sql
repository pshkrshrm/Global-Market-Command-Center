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

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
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

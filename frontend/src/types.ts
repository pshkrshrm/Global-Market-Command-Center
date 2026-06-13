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
  data_provider?: string;
  is_live?: boolean;
  as_of?: string;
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

export type User = {
  id: number;
  name: string;
  email: string;
};

export type AuthResponse = {
  user: User;
  token: string;
};

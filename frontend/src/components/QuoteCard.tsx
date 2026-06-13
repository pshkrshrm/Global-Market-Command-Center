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


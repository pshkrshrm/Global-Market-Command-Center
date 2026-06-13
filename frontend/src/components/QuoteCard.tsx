import type { Quote } from "../types";

type Props = {
  quote: Quote;
};

export function QuoteCard({ quote }: Props) {
  const positive = quote.change >= 0;
  const points = sparklinePoints(quote.symbol, positive);
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 shadow-xl shadow-black/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{quote.name}</p>
          <p className="text-xs text-slate-400">{quote.symbol}</p>
        </div>
        <span className={`text-xs font-semibold ${positive ? "text-rise" : "text-fall"}`}>
          {positive ? "+" : ""}
          {quote.change_percent.toFixed(2)}%
        </span>
      </div>
      <p className="mt-4 text-2xl font-semibold text-white">
        {quote.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </p>
      <p className={`mt-1 text-sm ${positive ? "text-rise" : "text-fall"}`}>
        {positive ? "+" : ""}
        {quote.change.toFixed(2)} {quote.currency}
      </p>
      <svg className="mt-4 h-12 w-full" viewBox="0 0 160 48" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`fill-${quote.symbol.replace(/\W/g, "")}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={positive ? "#22c55e" : "#ef4444"} stopOpacity="0.45" />
            <stop offset="100%" stopColor={positive ? "#22c55e" : "#ef4444"} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline fill="none" stroke={positive ? "#22c55e" : "#ef4444"} strokeWidth="2" points={points} />
        <polygon fill={`url(#fill-${quote.symbol.replace(/\W/g, "")})`} points={`0,48 ${points} 160,48`} />
      </svg>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>{quote.as_of ? new Date(quote.as_of).toLocaleString() : "No timestamp"}</span>
        <span className={quote.is_live ? "text-emerald-300" : "text-amber-300"}>
          {quote.is_live ? "Live" : "Fallback"}
        </span>
      </div>
    </article>
  );
}

function sparklinePoints(seed: string, positive: boolean) {
  let value = Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Array.from({ length: 18 }, (_, index) => {
    value = (value * 9301 + 49297) % 233280;
    const drift = positive ? index * 1.3 : index * -0.7;
    const y = Math.max(6, Math.min(42, 34 - drift - (value / 233280) * 18));
    return `${Math.round((index / 17) * 160)},${Math.round(y)}`;
  }).join(" ");
}

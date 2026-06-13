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
        <h1 className="text-3xl font-semibold text-white">Markets</h1>
        <p className="mt-1 text-sm text-slate-400">Indices, commodities, currencies, and personal watchlist.</p>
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
        <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900/80 shadow-xl shadow-black/10">
          <table className="min-w-full divide-y divide-slate-800 text-sm">
            <thead className="bg-slate-950/70 text-left text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Daily Change</th>
                <th className="px-4 py-3">Volume</th>
                <th className="px-4 py-3">52W High</th>
                <th className="px-4 py-3">52W Low</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {watchlist.data.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-white">{item.symbol}</td>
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

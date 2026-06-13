import { useCallback } from "react";
import { ArrowUpRight, DatabaseZap, Newspaper } from "lucide-react";
import { getCommodities, getCurrencies, getMarkets, getNews } from "../lib/api";
import { useApi } from "../hooks/useApi";
import { MarketChart } from "../components/MarketChart";
import { QuoteGrid } from "../components/QuoteGrid";
import { SectionHeader } from "../components/SectionHeader";

export function Dashboard() {
  const markets = useApi(useCallback(getMarkets, []), []);
  const commodities = useApi(useCallback(getCommodities, []), []);
  const currencies = useApi(useCallback(getCurrencies, []), []);
  const news = useApi(useCallback(getNews, []), []);
  const liveCount = markets.data.filter((quote) => quote.is_live).length;
  const bestMover = [...markets.data].sort((a, b) => b.change_percent - a.change_percent)[0];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-300">Live workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-white">Global Market Command Center</h1>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3">
            <div className="flex items-center gap-2 text-xs uppercase text-slate-400">
              <DatabaseZap className="h-4 w-4 text-blue-300" />
              Data source
            </div>
            <p className="mt-1 text-sm font-semibold text-white">
              {liveCount}/{markets.data.length || 0} live quotes
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3">
            <div className="flex items-center gap-2 text-xs uppercase text-slate-400">
              <ArrowUpRight className="h-4 w-4 text-emerald-300" />
              Top mover
            </div>
            <p className="mt-1 text-sm font-semibold text-white">
              {bestMover ? `${bestMover.name} ${bestMover.change_percent.toFixed(2)}%` : "Waiting for data"}
            </p>
          </div>
        </div>
      </header>

      <section>
        <SectionHeader title="Market Overview" subtitle="Indian and US index snapshot" />
        <QuoteGrid quotes={markets.data} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div>
            <SectionHeader title="Daily Momentum" subtitle="Percent change across tracked indices" />
            <MarketChart data={markets.data} />
          </div>
          <div className="grid gap-6 2xl:grid-cols-2">
            <div>
              <SectionHeader title="Commodities" />
              <QuoteGrid quotes={commodities.data} />
            </div>
            <div>
              <SectionHeader title="Currencies" />
              <QuoteGrid quotes={currencies.data} />
            </div>
          </div>
        </div>
        <div>
          <SectionHeader title="Top News" />
          <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 shadow-xl shadow-black/10">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
              <Newspaper className="h-4 w-4 text-blue-300" />
              Market feed
            </div>
            <div className="grid gap-3">
              {news.data.map((item) => (
                <a key={item.id} href={item.url} className="rounded-md border border-slate-800 bg-slate-950/60 p-4 hover:border-blue-400/60">
                  <p className="text-xs font-semibold uppercase text-blue-300">{item.category}</p>
                  <h3 className="mt-1 font-semibold text-white">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{item.source}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

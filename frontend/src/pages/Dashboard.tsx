import { useCallback } from "react";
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

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium text-slate-500">Live workspace</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">Global Market Command Center</h1>
      </header>

      <section>
        <SectionHeader title="Market Overview" subtitle="Indian and US index snapshot" />
        <QuoteGrid quotes={markets.data} />
      </section>

      <section>
        <SectionHeader title="Daily Momentum" subtitle="Percent change across tracked indices" />
        <MarketChart data={markets.data} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div>
          <SectionHeader title="Commodities" />
          <QuoteGrid quotes={commodities.data} />
        </div>
        <div>
          <SectionHeader title="Currencies" />
          <QuoteGrid quotes={currencies.data} />
        </div>
      </section>

      <section>
        <SectionHeader title="News Feed" />
        <div className="grid gap-3">
          {news.data.map((item) => (
            <a key={item.id} href={item.url} className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">{item.category}</p>
              <h3 className="mt-1 font-semibold text-ink">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{item.source}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}


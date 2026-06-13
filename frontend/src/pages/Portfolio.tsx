import { useCallback } from "react";
import { getPortfolio } from "../lib/api";
import { useApi } from "../hooks/useApi";
import { SectionHeader } from "../components/SectionHeader";

export function Portfolio() {
  const portfolio = useApi(useCallback(getPortfolio, []), []);
  const totalValue = portfolio.data.reduce((sum, item) => sum + Number(item.current_value), 0);
  const totalPnL = portfolio.data.reduce((sum, item) => sum + Number(item.profit_loss), 0);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-white">Portfolio</h1>
        <p className="mt-1 text-sm text-slate-400">Manual holdings with current value and P/L calculations.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 shadow-xl shadow-black/10">
          <p className="text-sm text-slate-400">Current Value</p>
          <p className="mt-2 text-2xl font-semibold text-white">{totalValue.toLocaleString()}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 shadow-xl shadow-black/10">
          <p className="text-sm text-slate-400">Profit / Loss</p>
          <p className={`mt-2 text-2xl font-semibold ${totalPnL >= 0 ? "text-rise" : "text-fall"}`}>
            {totalPnL.toLocaleString()}
          </p>
        </div>
      </div>

      <section>
        <SectionHeader title="Holdings" />
        <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900/80 shadow-xl shadow-black/10">
          <table className="min-w-full divide-y divide-slate-800 text-sm">
            <thead className="bg-slate-950/70 text-left text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Avg</th>
                <th className="px-4 py-3">Current</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">P/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {portfolio.data.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-white">{item.symbol}</td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3">{Number(item.average_price).toFixed(2)}</td>
                  <td className="px-4 py-3">{Number(item.current_price).toFixed(2)}</td>
                  <td className="px-4 py-3">{Number(item.current_value).toLocaleString()}</td>
                  <td className={`px-4 py-3 ${Number(item.profit_loss) >= 0 ? "text-rise" : "text-fall"}`}>
                    {Number(item.profit_loss).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

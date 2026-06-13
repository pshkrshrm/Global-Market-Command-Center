import { ServerCog } from "lucide-react";

export function Settings() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">Provider and deployment configuration.</p>
      </header>

      <section className="rounded-lg border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-black/10">
        <div className="flex items-center gap-3">
          <ServerCog className="h-5 w-5 text-blue-300" />
          <h2 className="font-semibold text-white">Market Data Provider</h2>
        </div>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-400">Active provider</dt>
            <dd className="mt-1 font-medium text-white">Yahoo live quotes with fallback snapshot</dd>
          </div>
          <div>
            <dt className="text-slate-400">Configuration</dt>
            <dd className="mt-1 font-medium text-white">Set MARKET_DATA_PROVIDER in environment</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

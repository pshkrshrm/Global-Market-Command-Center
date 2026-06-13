import { ServerCog } from "lucide-react";

export function Settings() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-ink">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Provider and deployment configuration.</p>
      </header>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <ServerCog className="h-5 w-5 text-slate-700" />
          <h2 className="font-semibold text-ink">Market Data Provider</h2>
        </div>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Active provider</dt>
            <dd className="mt-1 font-medium text-ink">Yahoo placeholder</dd>
          </div>
          <div>
            <dt className="text-slate-500">Configuration</dt>
            <dd className="mt-1 font-medium text-ink">Set MARKET_DATA_PROVIDER in environment</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}


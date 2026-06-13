import { Bell, BarChart3, BriefcaseBusiness, Gauge, Globe2, LogOut, Menu, Search, Settings as SettingsIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { AuthPanel } from "./components/AuthPanel";
import type { AuthResponse, User } from "./types";

const nav = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/markets", label: "Markets", icon: BarChart3 },
  { to: "/portfolio", label: "Portfolio", icon: BriefcaseBusiness },
  { to: "/settings", label: "Settings", icon: SettingsIcon }
];

export function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("gmcc_session");
    if (!stored) return;
    try {
      setUser((JSON.parse(stored) as AuthResponse).user);
    } catch {
      localStorage.removeItem("gmcc_session");
    }
  }, []);

  function logout() {
    localStorage.removeItem("gmcc_session");
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {authOpen && <AuthPanel onClose={() => setAuthOpen(false)} onAuth={setUser} />}

      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-800 bg-slate-950 px-4 py-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg border border-blue-400/30 bg-blue-500/10 text-blue-300">
            <Globe2 className="h-6 w-6" />
          </div>
          <h1 className="text-sm font-semibold leading-5 text-white">Global Market Command Center</h1>
        </div>
        <nav className="space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-blue-500/20 text-blue-200" : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
            <button className="rounded-md p-2 text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 text-sm md:flex">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span>Market monitor</span>
            </div>
            <div className="ml-auto flex flex-1 items-center justify-end gap-3">
              <label className="hidden w-full max-w-sm items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-400 md:flex">
                <Search className="h-4 w-4" />
                <input className="w-full bg-transparent outline-none" placeholder="Search stocks, news, etc..." />
              </label>
              <button className="rounded-md p-2 text-slate-400 hover:bg-slate-900 hover:text-white">
                <Bell className="h-5 w-5" />
              </button>
              {user ? (
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500 text-sm font-semibold text-white">
                    {user.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="hidden text-sm text-slate-200 sm:block">{user.name}</span>
                  <button onClick={logout} className="rounded-md p-2 text-slate-400 hover:bg-slate-900 hover:text-white">
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAuthOpen(true)}
                  className="rounded-md bg-blue-500 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-400"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

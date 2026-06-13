import { FormEvent, useState } from "react";
import { LogIn, UserPlus, X } from "lucide-react";
import { loginUser, registerUser } from "../lib/api";
import type { AuthResponse, User } from "../types";

type Props = {
  onClose: () => void;
  onAuth: (user: User) => void;
};

export function AuthPanel({ onClose, onAuth }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response: AuthResponse =
        mode === "register"
          ? await registerUser({ name, email, password })
          : await loginUser({ email, password });
      localStorage.setItem("gmcc_session", JSON.stringify(response));
      onAuth(response.user);
      onClose();
    } catch {
      setError(mode === "register" ? "Could not create that account." : "Invalid email or password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-4 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-950 p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-blue-300">{mode === "register" ? "Create user" : "Login"}</p>
            <h2 className="mt-1 text-xl font-semibold text-white">
              {mode === "register" ? "Open a workspace account" : "Welcome back"}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          {mode === "register" && (
            <label className="grid gap-1 text-sm text-slate-300">
              Name
              <input
                className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-blue-400"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
          )}
          <label className="grid gap-1 text-sm text-slate-300">
            Email
            <input
              className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-blue-400"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="grid gap-1 text-sm text-slate-300">
            Password
            <input
              className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-blue-400"
              type="password"
              minLength={mode === "register" ? 8 : 1}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
        </div>

        {error && <p className="mt-3 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

        <button
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-400 disabled:opacity-60"
          disabled={busy}
        >
          {mode === "register" ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
          {busy ? "Please wait" : mode === "register" ? "Create account" : "Login"}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "register" ? "login" : "register");
            setError("");
          }}
          className="mt-3 w-full text-sm text-blue-300 hover:text-blue-200"
        >
          {mode === "register" ? "Already have an account? Login" : "Need an account? Create one"}
        </button>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Coffee, Lock, ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@cafe.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (email === "admin@cafe.com" && password === "admin123") {
      localStorage.setItem("cafe_admin_auth", "true");
      router.push("/admin/dashboard");
    } else {
      setError("Invalid credentials. Use admin@cafe.com / admin123");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Menu
        </Link>
        <ThemeToggle />
      </div>

      <div className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-lg space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Coffee className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-bold">Admin Portal</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Sign in to manage live orders, menu, and revenue
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-accent-foreground transition hover:opacity-90"
          >
            <Lock className="h-4 w-4" />
            Sign In
          </button>
        </form>

        <p className="text-center text-[11px] text-muted-foreground">
          Demo credentials: <span className="font-mono">admin@cafe.com</span> /{" "}
          <span className="font-mono">admin123</span>
        </p>
      </div>
    </div>
  );
}

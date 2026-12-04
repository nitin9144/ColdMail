"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { login } from "@/features/auth";
import { Button } from "@/components/ui/button";
import { fieldClass, glassPanel, whiteButton } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(password);
      router.replace("/");
    } catch (caught) {
      setError(
        caught?.response?.data?.message ||
          caught.message ||
          "Unable to sign in"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-10">
      <form onSubmit={submit} className={`${glassPanel} w-full p-6 sm:p-8`}>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">Sign in</h1>
        <p className="mt-2 text-sm text-white/55">
          Enter your private app password to access your connected services.
        </p>
        <label htmlFor="password" className="mt-6 block text-sm text-white/75">
          App password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={`${fieldClass} mt-2 h-11 w-full rounded-xl px-3 text-sm`}
        />
        {error && (
          <p role="alert" className="mt-3 text-sm text-rose-300">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={loading || !password}
          className={`${whiteButton} mt-5 h-11 w-full rounded-xl`}
        >
          {loading ? "Signing in..." : "Continue"}
        </Button>
      </form>
    </main>
  );
}

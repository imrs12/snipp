"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();
const field =
  "w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-200";

export default function SignIn() {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    setBusy(true);
    setError("");

    try {
      const result = isNew
        ? await authClient.signUp.email({ name: String(data.get("name")), email, password })
        : await authClient.signIn.email({ email, password });

      if (result.error) setError(result.error.message ?? "Something went wrong");
      else window.location.href = "/dashboard";
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-teal-800 to-cyan-700 p-4">
      <Link href="/" className="mb-6 text-3xl font-bold text-white">
        Snipp
      </Link>

      <div className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-7 text-slate-800 shadow-xl">
        <h1 className="text-2xl font-bold">{isNew ? "Create account" : "Sign in"}</h1>

        <button
          onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}
          className="w-full rounded-lg border border-slate-300 p-3 font-medium hover:bg-slate-50"
        >
          Continue with Google
        </button>
        <p className="text-center text-sm text-slate-500">or use your email</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isNew && <input name="name" aria-label="Name" placeholder="Name" required className={field} />}
          <input name="email" type="email" aria-label="Email" placeholder="Email" required className={field} />
          <input name="password" type="password" aria-label="Password" placeholder="Password" minLength={8} required className={field} />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-teal-700 p-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
            {busy ? "Please wait..." : isNew ? "Create account" : "Sign in"}
          </button>
        </form>

        <button
          onClick={() => { setIsNew(!isNew); setError(""); }}
          className="w-full text-sm text-teal-700 underline"
        >
          {isNew ? "I already have an account" : "Create an account"}
        </button>
      </div>
    </main>
  );
}
"use client";

import { useState, type FormEvent } from "react";
import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();
const field = "w-full rounded-lg border border-slate-300 p-3";

export default function SignIn() {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));

    const result = isNew
      ? await authClient.signUp.email({ name: String(data.get("name")), email, password })
      : await authClient.signIn.email({ email, password });

    if (result.error) setError(result.error.message ?? "Something went wrong");
    else window.location.href = "/dashboard";
  }

  return (
    <main className="mx-auto max-w-sm space-y-3 p-6">
      <h1 className="text-2xl font-bold">{isNew ? "Create account" : "Sign in"}</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        {isNew && <input name="name" placeholder="Name" required className={field} />}
        <input name="email" type="email" placeholder="Email" required className={field} />
        <input name="password" type="password" placeholder="Password" minLength={8} required className={field} />
        <button className="w-full rounded-lg bg-teal-700 p-3 text-white">Continue</button>
      </form>
      <button className="w-full rounded-lg border p-3" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}>
        Continue with Google
      </button>
      <button className="text-teal-700 underline" onClick={() => setIsNew(!isNew)}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </main>
  );
}
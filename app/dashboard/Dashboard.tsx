"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createAuthClient } from "better-auth/react";
import { createLink, deleteLink } from "./actions";
import { useRouter } from "next/navigation";

type LinkRow = {
  id: string;
  code: string;
  url: string;
  clicks: number;
  created: string;
  week: number;
  expires: string;
};

const authClient = createAuthClient();

const field =
  "w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-200";

export default function Dashboard({
  name,
  links,
}: {
  name: string;
  links: LinkRow[];
}) {
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState("0");

  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();

  const shown = links.filter((l) =>
    `${l.code} ${l.url}`.toLowerCase().includes(search.toLowerCase()),
  );

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await createLink(url, code, Number(days));

      if (result.error) return setError(result.error);

      setUrl("");
      setCode("");
    } catch {
      setError("Couldn't save the link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(c: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${c}`);
      setCopied(c);
    } catch {
      setError("Couldn't copy the link.");
    }
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 md:flex">
      <aside className="flex items-center justify-between gap-3 bg-white px-4 py-3 md:block md:w-56 md:p-6">
        <p className="text-xl font-bold text-teal-800 md:text-2xl">Snipp</p>
        <div className="flex min-w-0 items-center gap-3 md:block">
          <p className="hidden truncate text-sm text-slate-500 md:mt-4 md:block">
            {name}
          </p>
          <button
            onClick={signOut}
            className="shrink-0 text-sm font-semibold text-teal-700 underline md:mt-2"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <section className="bg-gradient-to-r from-teal-800 to-cyan-700 px-3 pb-20 pt-5 sm:px-4 sm:pb-24 sm:pt-8">
          <form
            onSubmit={handleSubmit}
            className="mx-auto max-w-2xl space-y-3 rounded-xl bg-white p-4 shadow-lg sm:p-6"
          >
            <h1 className="text-xl font-semibold">Make a short link</h1>

            <input
              className={field}
              aria-label="Long URL"
              placeholder="Paste a long URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />

            <select
              aria-label="Expiry"
              className={field}
              value={days}
              onChange={(e) => setDays(e.target.value)}
            >
              <option value="0">Never expires</option>
              <option value="1">1 day</option>
              <option value="7">7 days</option>
              <option value="30">30 days</option>
            </select>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className={field}
                aria-label="Custom code"
                placeholder="Custom code (optional)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />

              <button
                disabled={busy}
                className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white disabled:opacity-60"
              >
                {busy ? "Saving..." : "Shorten"}
              </button>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
          </form>
        </section>

        <section className="mx-3 -mt-14 rounded-xl bg-white p-4 shadow sm:mx-4 sm:-mt-16 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">Your links</h2>
              <p className="text-sm text-slate-500">
                {links.length} links, {totalClicks} clicks
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <input
                className={`${field} sm:!w-56`}
                aria-label="Search links"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                onClick={() => startRefresh(() => router.refresh())}
                disabled={refreshing}
                className="shrink-0 rounded-lg bg-teal-50 px-4 py-3 font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-60"
              >
                {refreshing ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>
          </div>

          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {["Original URL", "Created", "Short link", "Clicks", ""].map(
                    (h, i) => (
                      <th
                        key={i}
                        className={`p-3 font-medium ${i === 0 || i === 1 ? "hidden sm:table-cell" : ""}`}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>

              <tbody>
                {shown.map((l) => (
                  <tr key={l.id} className="border-t border-slate-100">
                    <td className="hidden max-w-56 truncate p-3 sm:table-cell">
                      {l.url}
                    </td>
                    <td className="hidden whitespace-nowrap p-3 sm:table-cell">
                      {l.created}
                    </td>
                    {/* Short link with aligned Copy buttons */}
                    <td className="whitespace-nowrap p-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-24 text-teal-700">
                          /{l.code}
                        </span>

                        <button
                          onClick={() => copy(l.code)}
                          className="shrink-0 rounded border px-3 py-1"
                        >
                          {copied === l.code ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </td>

                    <td className="whitespace-nowrap p-3">
                      {l.clicks} total, {l.week} this week
                      <div className="text-xs text-slate-500">
                        Expires: {l.expires}
                      </div>
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() =>
                          deleteLink(l.id).catch(() =>
                            setError("Couldn't delete the link."),
                          )
                        }
                        className="text-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-3 md:hidden">
            {shown.map((l) => (
              <article
                key={l.id}
                className="rounded-lg border border-slate-200 p-3"
              >
                <p className="break-all text-sm text-slate-600">{l.url}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-semibold text-teal-700">
                    /{l.code}
                  </span>
                  <button
                    onClick={() => copy(l.code)}
                    className="shrink-0 rounded border border-slate-300 px-4 py-2 text-sm font-semibold"
                  >
                    {copied === l.code ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-slate-500">
                  <span>
                    {l.clicks} total, {l.week} this week
                  </span>
                  <span>Expires: {l.expires}</span>
                </div>
                <button
                  onClick={() =>
                    deleteLink(l.id).catch(() =>
                      setError("Couldn't delete the link."),
                    )
                  }
                  className="mt-2 min-h-11 font-semibold text-red-600"
                >
                  Delete
                </button>
              </article>
            ))}
          </div>

          {shown.length === 0 && (
            <p className="p-6 text-center text-slate-500">No links to show.</p>
          )}
        </section>
      </main>
    </div>
  );
}

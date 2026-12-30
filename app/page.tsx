import Link from "next/link";

export const metadata = {
  title: "Snipp: short links with click counts",
  description: "Shorten long URLs, pick your own code, set an expiry and count clicks.",
};

const features = [
  ["Your own codes", "Choose a short code people can remember, or let Snipp make one."],
  ["Links that expire", "Set a link to stop working after 1, 7 or 30 days."],
  ["Click counts", "See total clicks and clicks from the past week."],
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <div className="bg-gradient-to-r from-teal-800 to-cyan-700 px-6 text-white">
        <header className="mx-auto flex max-w-4xl items-center justify-between py-5">
          <p className="text-2xl font-bold">Snipp</p>
          <Link href="/sign-in" className="font-medium hover:underline">
            Sign in
          </Link>
        </header>

        <main className="mx-auto max-w-4xl py-16 text-center sm:py-24">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Long link in. Short link out.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-teal-50">
            Make links that are easy to share, then see how often they get clicked.
          </p>
          <Link
            href="/dashboard"
            className="mt-8 inline-block rounded-lg bg-amber-300 px-7 py-3 font-semibold text-slate-900 hover:bg-amber-200"
          >
            Shorten a link
          </Link>
          <p className="mx-auto mt-10 max-w-md break-all rounded-lg bg-white/10 p-4 font-mono text-sm">
            example.com/blog/2026/a-very-long-article-title
            <span className="mt-2 block text-lg text-amber-300">→ /my-article</span>
          </p>
        </main>
      </div>

      <section className="mx-auto grid max-w-4xl gap-4 px-6 py-12 sm:grid-cols-3">
        {features.map(([title, text]) => (
          <div key={title} className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-teal-800">{title}</h2>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
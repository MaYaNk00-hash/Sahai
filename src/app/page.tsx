import Link from "next/link";
import { loadKnowledgeBase } from "@/lib/schemes-repo";

export default function Home() {
  const { schemes, source, lastCrawled } = loadKnowledgeBase();

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-6 py-20 text-center sm:py-28">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          SahAI
        </h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          Most MSME owners don&apos;t know which government schemes, subsidies, or exemptions
          they already qualify for. SahAI tells them, in their own language, without needing a
          CA to ask first.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/intake"
            className="flex h-12 items-center justify-center rounded-full bg-zinc-900 px-8 text-base font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Check my eligibility
          </Link>
          <span className="text-sm text-zinc-500 dark:text-zinc-500">
            Takes about 2 minutes. No login required.
          </span>
        </div>

        <div className="mt-16 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3">
          <FeatureCard
            title="Scheme & subsidy discovery"
            body="A deterministic eligibility check against real MSME schemes — not an LLM guessing."
          />
          <FeatureCard
            title="Plain-language compliance checklist"
            body="GST, labor, and MSME deadlines relevant to your business, explained simply."
          />
          <FeatureCard
            title="Confidence-gated answers"
            body="Low-confidence or stale matches are flagged for CA review, never stated with false authority."
          />
        </div>

        <p className="mt-16 max-w-xl text-xs text-zinc-500 dark:text-zinc-500">
          SahAI is not a CA replacement. Filing, signing, and legal liability still require a
          professional — SahAI is here for businesses that have no CA today, or owners who want
          clarity before consulting one.
        </p>

        <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-600">
          Knowledge base: {schemes.length} schemes tracked ·{" "}
          {source === "crawler" && lastCrawled
            ? `last crawled ${new Date(lastCrawled).toLocaleString("en-IN")}`
            : "seed dataset (crawler not yet run)"}
        </p>
      </main>
    </div>
  );
}

function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{body}</p>
    </div>
  );
}

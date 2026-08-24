"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { generateChecklist } from "@/lib/checklist";
import { matchAllSchemes } from "@/lib/eligibility";
import { getProfileLocally } from "@/lib/local-profile-store";
import type { BusinessProfile, ChecklistItem, Scheme, SchemeMatch } from "@/lib/types";
import type { FeedbackStats } from "@/lib/db";
import ResultsView from "./ResultsView";

interface KnowledgeBaseResponse {
  source: "crawler" | "seed";
  lastCrawled?: string;
  schemeCount: number;
  schemes: Scheme[];
  feedbackStats: Record<string, FeedbackStats>;
}

type LoadState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      profile: BusinessProfile;
      checklist: ChecklistItem[];
      matches: SchemeMatch[];
      knowledgeBase: { source: "crawler" | "seed"; lastCrawled?: string; schemeCount: number };
      feedbackStats: Record<string, FeedbackStats>;
    };

export default function ResultsLoader({ id }: { id: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const profile = await getProfileLocally(id);
        if (!profile) {
          if (!cancelled) setState({ status: "not-found" });
          return;
        }

        // Public scheme catalog only — no personal data leaves the device for this call.
        const res = await fetch("/api/knowledge-base");
        if (!res.ok) throw new Error("Could not load the scheme catalog");
        const kb: KnowledgeBaseResponse = await res.json();

        const matches = matchAllSchemes(profile, kb.schemes);
        const checklist = generateChecklist(profile);

        if (!cancelled) {
          setState({
            status: "ready",
            profile,
            checklist,
            matches,
            knowledgeBase: { source: kb.source, lastCrawled: kb.lastCrawled, schemeCount: kb.schemeCount },
            feedbackStats: kb.feedbackStats,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            status: "error",
            message: err instanceof Error ? err.message : "Something went wrong loading your results.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.status === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-sm text-zinc-500 dark:text-zinc-500">
        Reading your encrypted data from this device...
      </div>
    );
  }

  if (state.status === "not-found") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">No data found on this device</h1>
        <p className="max-w-sm text-sm text-zinc-500 dark:text-zinc-500">
          Your business data lives only on the device and browser you created it on — it isn&apos;t on our
          servers to look up. If you&apos;re on a different device or browser, restore from an encrypted
          backup on the privacy page.
        </p>
        <div className="flex gap-3">
          <Link
            href="/intake"
            className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white dark:bg-white dark:text-zinc-900"
          >
            Start a new assessment
          </Link>
          <Link
            href="/privacy"
            className="rounded-full border border-zinc-300 px-6 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
          >
            Restore from backup
          </Link>
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-24 text-center text-sm text-red-600 dark:text-red-400">
        {state.message}
      </div>
    );
  }

  return (
    <ResultsView
      profile={state.profile}
      checklist={state.checklist}
      matches={state.matches}
      knowledgeBase={state.knowledgeBase}
      feedbackStats={state.feedbackStats}
    />
  );
}

import { NextResponse } from "next/server";
import { getSchemeFeedbackStats } from "@/lib/db";
import { loadKnowledgeBase } from "@/lib/schemes-repo";

/**
 * Public, non-personal data only: the scheme catalog and anonymous
 * per-scheme feedback tallies. Nothing about the requester is read or
 * stored — this is safe to call from client-side code that otherwise
 * never talks to the server about a user's business profile.
 */
export async function GET() {
  const { schemes, source, lastCrawled, sourcesTracked } = loadKnowledgeBase();

  const feedbackStats: Record<string, ReturnType<typeof getSchemeFeedbackStats>> = {};
  for (const scheme of schemes) {
    feedbackStats[scheme.id] = getSchemeFeedbackStats(scheme.id);
  }

  return NextResponse.json({
    source,
    lastCrawled,
    sourcesTracked,
    schemeCount: schemes.length,
    schemes,
    feedbackStats,
  });
}

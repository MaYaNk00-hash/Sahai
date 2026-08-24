import type { Scheme } from "@/lib/types";
import schemesJson from "./schemes.json";

/**
 * Seed scheme dataset, checked in as JSON so it's shared verbatim between
 * the Next.js app (imported here) and the standalone crawler script
 * (scripts/crawler.js, which reads the same file directly). This is the
 * hand-verified baseline the app uses until the crawler pipeline has been
 * run; once it has, data/knowledge-base/schemes.json (crawler output) takes
 * precedence — see src/lib/schemes-repo.ts.
 *
 * Eligibility criteria are simplified approximations of real published
 * scheme rules for demo purposes — every scheme links to its official
 * source and carries a lastVerified date so the UI can show data freshness
 * and gate confidence accordingly.
 */
export const SEED_SCHEMES: Scheme[] = schemesJson as Scheme[];

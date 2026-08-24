import { NextResponse } from "next/server";
import { getSchemeFeedbackStats, recordSchemeFeedback } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.schemeId !== "string" || typeof body.correct !== "boolean") {
    return NextResponse.json({ error: "Invalid feedback payload" }, { status: 400 });
  }
  recordSchemeFeedback(body.schemeId, body.correct);
  return NextResponse.json(getSchemeFeedbackStats(body.schemeId));
}

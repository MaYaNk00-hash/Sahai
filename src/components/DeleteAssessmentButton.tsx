"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteProfileLocally } from "@/lib/local-profile-store";

export default function DeleteAssessmentButton({ profileId }: { profileId: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "confirming" | "deleting" | "done">("idle");

  async function handleDelete() {
    setState("deleting");
    try {
      await deleteProfileLocally(profileId);
      setState("done");
      setTimeout(() => router.push("/"), 1200);
    } catch {
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400">
        Deleted from this device. Taking you back home...
      </p>
    );
  }

  if (state === "confirming" || state === "deleting") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-zinc-700 dark:text-zinc-300">Delete this assessment permanently?</span>
        <button
          onClick={handleDelete}
          disabled={state === "deleting"}
          className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
        >
          {state === "deleting" ? "Deleting..." : "Yes, delete"}
        </button>
        <button
          onClick={() => setState("idle")}
          disabled={state === "deleting"}
          className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setState("confirming")}
      className="rounded-full border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/20"
    >
      Delete my data
    </button>
  );
}

"use client";

import { useState } from "react";
import type { Language } from "@/lib/types";
import { useIsClient } from "@/lib/use-is-client";

const LANG_TAG: Record<Language, string> = { en: "en-IN", hi: "hi-IN" };

/** Read-aloud button using the browser's native Web Speech API — no external service or API key. */
export default function SpeakButton({ text, language }: { text: string; language: Language }) {
  const isClient = useIsClient();
  const [speaking, setSpeaking] = useState(false);

  if (!isClient || !("speechSynthesis" in window)) return null;

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANG_TAG[language];
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={speaking ? "Stop reading aloud" : "Read aloud"}
      className="shrink-0 rounded-full border border-zinc-300 px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
    >
      {speaking ? "⏹" : "🔊"}
    </button>
  );
}

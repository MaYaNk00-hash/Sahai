import BackupControls from "@/components/BackupControls";
import DeleteAssessmentButton from "@/components/DeleteAssessmentButton";

export default async function PrivacyPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-16">
      <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">How SahAI handles your data</h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-500">
        Plain statements about what actually happens in this build — not a legal boilerplate page.
      </p>

      <div className="mt-6 flex flex-col gap-4 text-sm text-zinc-700 dark:text-zinc-300">
        <Item title="Where your business profile lives">
          Encrypted, in your browser&apos;s local storage (IndexedDB) — on this device only. It is never
          sent to or saved on a SahAI server. If you clear this browser&apos;s storage or switch devices,
          it&apos;s gone unless you&apos;ve downloaded a backup (below).
        </Item>
        <Item title="How the encryption actually works">
          The first time you use SahAI on a device, it generates a real AES-256 encryption key and keeps it
          in that device&apos;s local storage. Every save encrypts your profile before it touches storage;
          it&apos;s decrypted only in memory, only when the page needs to show it to you — the readable
          version is never itself saved anywhere.
        </Item>
        <Item title="What this encryption does and doesn't protect against" tone="warning">
          This protects your data if someone inspects the raw browser storage files, or if a backup file
          you exported is intercepted in transit. It does <strong>not</strong> protect against someone with
          full access to your unlocked device running the app itself — there&apos;s no password gate. A
          production version should derive the key from a PIN or password you set, so device access alone
          isn&apos;t enough. That upgrade isn&apos;t built yet — we&apos;d rather say so than imply
          otherwise.
        </Item>
        <Item title="Uploaded documents">
          A GST certificate, Udyam certificate, or invoice — as a photo, PDF, or Word file — is sent to
          our server exactly once, to read the text off it. The server processes it in memory and discards
          it immediately — it&apos;s never written to disk, a database, or a log. You can optionally keep
          an encrypted copy on your own device (opt-in, at upload time); we don&apos;t keep one ourselves
          either way.
        </Item>
        <Item title="What does briefly touch our server">
          Three things, and nothing else: (1) reading an uploaded document, described above; (2) fetching
          the public list of government schemes, which contains no information about you; (3) an anonymous
          thumbs-up/down on a scheme match, which records only a scheme id and yes/no — no profile data,
          no identity. None of these are logged with request contents in this codebase. If this app is
          deployed on hosting infrastructure that logs requests by default, that platform&apos;s logging
          should be configured to exclude bodies — that&apos;s a deployment setting we&apos;d need to make,
          not something application code alone can force.
        </Item>
        <Item title="No third-party AI calls">
          Scheme matching is a deterministic rule engine that runs in your browser. The plain-language
          explanations are template-generated, also in your browser, not sent to an external AI API, in
          this build.
        </Item>
        <Item title="Moving your data to another device">
          Download an encrypted backup file and restore it on another device or browser — see the export
          and import controls below.
        </Item>
      </div>

      <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Backup & restore</h2>
        <BackupControls />
      </div>

      <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Delete this assessment</h2>
        {id ? (
          <DeleteAssessmentButton profileId={id} />
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Open this page from the link on your results page to delete that specific assessment from this
            device.
          </p>
        )}
      </div>
    </div>
  );
}

function Item({
  title,
  children,
  tone = "neutral",
}: {
  title: string;
  children: React.ReactNode;
  tone?: "neutral" | "warning";
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        tone === "warning"
          ? "border-amber-200 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20"
          : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
      }`}
    >
      <p className="font-medium text-zinc-900 dark:text-zinc-100">{title}</p>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">{children}</p>
    </div>
  );
}

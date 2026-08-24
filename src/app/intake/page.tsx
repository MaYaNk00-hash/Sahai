import IntakeForm from "@/components/intake/IntakeForm";

export default function IntakePage() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="mx-auto mb-8 w-full max-w-xl text-center">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Tell us about your business</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          This stays on this device — nothing is shared with third parties.
        </p>
      </div>
      <IntakeForm />
    </div>
  );
}

import ResultsLoader from "@/components/results/ResultsLoader";

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <ResultsLoader id={id} />
    </div>
  );
}

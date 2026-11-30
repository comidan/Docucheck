export default function FilterSummary({ summary }: { summary: string }) {
  return summary ? <p role="status" className="mt-2 text-sm text-slate-700">{summary}</p> : null;
}

import { Sparkles } from "lucide-react";

function AIBadge({ hasExplanation }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${
        hasExplanation ? "bg-primary/10 text-sidebar" : "bg-slate-100 text-muted"
      }`}
    >
      <Sparkles size={13} />
      {hasExplanation ? "Available" : "No AI"}
    </span>
  );
}

export default AIBadge;


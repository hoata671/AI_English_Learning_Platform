import { X } from "lucide-react";

function LearningResultDetailModal({ result, onClose }) {
  if (!result) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <section className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-line bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-line p-5">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-muted">Learning Result</p>
            <h2 className="mt-1 text-2xl font-black text-ink">{result.lessonTitle || "Unknown lesson"}</h2>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-2xl border border-line" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </header>

        <div className="grid gap-5 p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-surface p-4">
              <p className="text-xs font-bold uppercase text-muted">Learner</p>
              <p className="mt-1 font-bold text-ink">{result.learnerName || "Learner"}</p>
            </div>
            <div className="rounded-2xl bg-surface p-4">
              <p className="text-xs font-bold uppercase text-muted">Score</p>
              <p className="mt-1 font-bold text-ink">{Math.round((result.score || 0) / 10)}/10</p>
            </div>
            <div className="rounded-2xl bg-surface p-4">
              <p className="text-xs font-bold uppercase text-muted">Progress</p>
              <p className="mt-1 font-bold text-ink">{result.progressSnapshot || 0}%</p>
            </div>
          </div>

          <DetailBlock label="Exercise question" value={result.exerciseQuestion || "No question"} />
          <DetailBlock label="User answer" value={result.userAnswer || "No answer"} />
          <DetailBlock label="Feedback" value={result.feedback || "No feedback"} />
          <DetailBlock label="AI explanation" value={result.aiExplanation || "No AI explanation yet"} />
        </div>
      </section>
    </div>
  );
}

function DetailBlock({ label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-xs font-black uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink">{value}</p>
    </div>
  );
}

export default LearningResultDetailModal;


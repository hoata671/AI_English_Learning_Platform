import { X } from "lucide-react";
import { useState } from "react";

function UpdateScoreModal({ onClose, onSubmit, result }) {
  const [score, setScore] = useState(result?.score || 0);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!result) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    await onSubmit(result.id, { score: Number(score), note });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <form className="w-full max-w-md rounded-[28px] border border-line bg-white p-5 shadow-2xl" onSubmit={handleSubmit}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-muted">Update Score</p>
            <h2 className="mt-1 text-2xl font-black text-ink">{result.lessonTitle || "Learning result"}</h2>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-2xl border border-line" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        <label className="mt-5 grid gap-2 text-sm font-bold text-ink">
          New score (0-100)
          <input
            className="rounded-2xl border border-line px-4 py-3 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
            max={100}
            min={0}
            onChange={(event) => setScore(event.target.value)}
            required
            type="number"
            value={score}
          />
        </label>

        <label className="mt-4 grid gap-2 text-sm font-bold text-ink">
          Note
          <textarea
            className="min-h-28 rounded-2xl border border-line px-4 py-3 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
            onChange={(event) => setNote(event.target.value)}
            placeholder="Updated by instructor after manual review"
            value={note}
          />
        </label>

        <div className="mt-5 flex justify-end gap-3">
          <button className="rounded-2xl border border-line px-4 py-2 font-bold" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="rounded-2xl bg-sidebar px-4 py-2 font-bold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : "Save score"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UpdateScoreModal;


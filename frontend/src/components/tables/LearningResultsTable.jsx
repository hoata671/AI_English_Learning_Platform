import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import AIBadge from "../shared/AIBadge.jsx";
import SmallProgressBar from "../progress/SmallProgressBar.jsx";

function LearningResultsTable({ isAdmin, onDelete, onUpdateScore, onView, results = [] }) {
  const [openMenuId, setOpenMenuId] = useState(null);

  return (
    <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              {isAdmin ? <th className="px-5 py-4">Learner</th> : null}
              <th className="px-5 py-4">Lesson</th>
              <th className="px-5 py-4">Exercise</th>
              <th className="px-5 py-4">Answer</th>
              <th className="px-5 py-4">Score</th>
              <th className="px-5 py-4">AI Explanation</th>
              <th className="px-5 py-4">Progress</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => (
              <tr className="border-t border-line hover:bg-surface/70" key={result.id}>
                {isAdmin ? <td className="px-5 py-4 font-bold text-ink">{result.learnerName || "Learner"}</td> : null}
                <td className="px-5 py-4 font-semibold text-ink">{result.lessonTitle || "Unknown lesson"}</td>
                <td className="max-w-56 px-5 py-4 text-muted">
                  <p className="line-clamp-2">{result.exerciseQuestion || "Unknown exercise"}</p>
                </td>
                <td className="max-w-56 px-5 py-4 text-muted">
                  <p className="line-clamp-2">{result.userAnswer}</p>
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-sidebar px-3 py-1 text-xs font-black text-white">
                    {Math.round((result.score || 0) / 10)}/10
                  </span>
                </td>
                <td className="px-5 py-4">
                  <AIBadge hasExplanation={Boolean(result.aiExplanation)} />
                </td>
                <td className="px-5 py-4">
                  <SmallProgressBar value={result.progressSnapshot} />
                </td>
                <td className="relative px-5 py-4 text-right">
                  <button
                    className="inline-grid h-9 w-9 place-items-center rounded-xl border border-line text-muted hover:text-ink"
                    onClick={() => setOpenMenuId(openMenuId === result.id ? null : result.id)}
                    type="button"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  {openMenuId === result.id ? (
                    <div className="absolute right-5 top-14 z-20 w-44 rounded-2xl border border-line bg-white p-2 text-left shadow-soft">
                      <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold hover:bg-surface" onClick={() => onView(result)} type="button">
                        <Eye size={15} />
                        View detail
                      </button>
                      {isAdmin ? (
                        <>
                          <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-muted hover:bg-surface" onClick={() => onUpdateScore(result)} type="button">
                            <Pencil size={15} />
                            Update score
                          </button>
                          <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50" onClick={() => onDelete(result.id)} type="button">
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
            {!results.length ? (
              <tr>
                <td className="px-5 py-10 text-center text-muted" colSpan={isAdmin ? 8 : 7}>
                  No learning results yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default LearningResultsTable;

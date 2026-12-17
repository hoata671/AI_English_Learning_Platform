import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const PAGE_SIZE = 5;

function levelBadgeClass(level) {
  if (level === "advanced") {
    return "bg-purple-50 text-purple-700";
  }
  if (level === "intermediate") {
    return "bg-blue-50 text-blue-700";
  }
  return "bg-emerald-50 text-emerald-700";
}

function RecentLessonsTable({ lessons = [] }) {
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);
  const totalPages = Math.max(1, Math.ceil(lessons.length / PAGE_SIZE));
  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return lessons.slice(start, start + PAGE_SIZE);
  }, [lessons, page]);

  return (
    <section className="rounded-2xl border border-line bg-white shadow-soft">
      <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-muted">Recent Lessons</p>
          <h2 className="mt-1 text-xl font-bold text-ink">Content overview</h2>
        </div>
        <Link className="w-fit rounded-2xl bg-sidebar px-4 py-2 text-sm font-bold text-white" to="/admin/content">
          Add lesson
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-4">Lesson title</th>
              <th className="px-5 py-4">Level</th>
              <th className="px-5 py-4">Topic</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((lesson) => (
              <tr className="border-t border-line transition hover:bg-surface/80" key={lesson.id}>
                <td className="px-5 py-4">
                  <p className="font-bold text-ink">{lesson.title}</p>
                  <p className="mt-1 line-clamp-1 max-w-md text-xs text-muted">{lesson.content}</p>
                </td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${levelBadgeClass(lesson.level)}`}>
                    {lesson.level}
                  </span>
                </td>
                <td className="px-5 py-4 text-muted">General English</td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-sidebar">Published</span>
                </td>
                <td className="relative px-5 py-4 text-right">
                  <button
                    className="inline-grid h-9 w-9 place-items-center rounded-xl border border-line text-muted transition hover:border-primary hover:text-ink"
                    onClick={() => setOpenMenuId(openMenuId === lesson.id ? null : lesson.id)}
                    type="button"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  {openMenuId === lesson.id ? (
                    <div className="absolute right-5 top-14 z-10 w-40 rounded-2xl border border-line bg-white p-2 text-left shadow-soft">
                      <Link className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-surface" to={`/lessons/${lesson.id}`}>
                        <Pencil size={15} />
                        View detail
                      </Link>
                      <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" type="button">
                        <Trash2 size={15} />
                        Archive
                      </button>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
            {pageItems.length === 0 ? (
              <tr>
                <td className="px-5 py-8 text-center text-muted" colSpan={5}>
                  No lessons available.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            className="rounded-xl border border-line px-3 py-2 text-sm font-bold text-ink disabled:opacity-40"
            disabled={page === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            type="button"
          >
            Previous
          </button>
          <button
            className="rounded-xl border border-line px-3 py-2 text-sm font-bold text-ink disabled:opacity-40"
            disabled={page === totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            type="button"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(RecentLessonsTable);

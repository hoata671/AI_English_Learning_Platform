import { motion } from "framer-motion";
import { BookOpen, Pencil } from "lucide-react";
import { memo } from "react";
import { Link } from "react-router-dom";

const levelMeta = {
  beginner: { label: "Cơ bản", color: "bg-emerald-50 text-emerald-700", gradient: "from-slate-100 to-cyan-50" },
  intermediate: { label: "Trung cấp", color: "bg-blue-50 text-blue-700", gradient: "from-indigo-50 to-cyan-50" },
  advanced: { label: "Nâng cao", color: "bg-purple-50 text-purple-700", gradient: "from-purple-50 to-indigo-50" }
};

function LessonCard({ index, lesson }) {
  const meta = levelMeta[lesson.level] || levelMeta.beginner;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.28, ease: "easeOut" }}
    >
      <Link
        className="group block overflow-hidden rounded-[28px] border border-line bg-white shadow-soft transition hover:-translate-y-1 hover:border-primary"
        to={`/lessons/${lesson.id}`}
      >
        <div className={`relative h-40 bg-gradient-to-br ${meta.gradient}`}>
          <div className="absolute bottom-5 left-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/80 text-sidebar shadow-sm">
            <BookOpen size={24} />
          </div>
          <div className="absolute right-5 top-5 rounded-full bg-white/80 px-3 py-1 text-xs font-black text-sidebar">
            {meta.label}
          </div>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="line-clamp-2 text-base font-black uppercase tracking-tight text-ink">{lesson.title}</h3>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                {meta.label} · {lesson.exerciseCount != null ? `${lesson.exerciseCount} bài tập` : "Bài tập đi kèm"}
              </p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sidebar text-white transition group-hover:bg-brand-700">
              <Pencil size={16} />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default memo(LessonCard);

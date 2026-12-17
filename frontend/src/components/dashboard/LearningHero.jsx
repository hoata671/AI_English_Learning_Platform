import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { Link } from "react-router-dom";

import CircularProgress from "../progress/CircularProgress.jsx";

function LearningHero({ progressRate = 0, user, lesson }) {
  return (
    <section className="grid gap-4 lg:grid-cols-[210px_minmax(0,1fr)]">
    <motion.div
    // Thêm "flex items-center justify-center"
    className="flex items-center justify-center rounded-[28px] bg-sidebar p-6 shadow-soft"
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    >
        <CircularProgress value={progressRate} />
      </motion.div>

      <motion.div
        className="relative overflow-hidden rounded-[28px] bg-[#EEF2FF] p-6 shadow-soft"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.3 }}
      >
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-brand-700">Đang diễn ra</p>
          <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight text-ink md:text-4xl">
            Chào mừng trở lại, <span className="text-brand-700">{user?.name || "Learner"}</span>.
          </h1>
          <p className="mt-4 text-lg font-bold text-ink">{lesson?.title || "Bắt đầu bài học đầu tiên của bạn"}</p>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
            Tiếp tục hành trình học tiếng Anh với bài học phù hợp và bài tập đi kèm.
          </p>
          <Link
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-brand-600"
            to={lesson?.id ? `/lessons/${lesson.id}` : "/lessons"}
          >
            <Play fill="currentColor" size={16} />
            Tiếp tục học
          </Link>
        </div>
        <div className="absolute right-7 top-7 hidden h-28 w-36 rotate-3 rounded-2xl bg-[#BFCBFF] lg:block" />
        <div className="absolute bottom-8 right-36 hidden h-16 w-16 rounded-full bg-primary/30 blur-2xl lg:block" />
      </motion.div>
    </section>
  );
}

export default LearningHero;


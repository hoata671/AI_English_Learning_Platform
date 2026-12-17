import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import LearningHero from "../../components/dashboard/LearningHero.jsx";
import LessonGrid from "../../components/lessons/LessonGrid.jsx";
import { getLessons } from "../../services/lessonService";
import { getUserProgress } from "../../services/progressService";
import { useAuth } from "../../store/AuthContext";

function DashboardPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    setStatus("loading");
    Promise.all([getUserProgress(user.id), getLessons()])
      .then(([progressData, lessonData]) => {
        setProgress(progressData);
        setLessons(lessonData);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [user?.id]);

  const currentLesson = useMemo(() => {
    const inProgress = progress?.progress?.find((item) => item.status === "in-progress");
    if (inProgress) {
      return lessons.find((lesson) => lesson.id === inProgress.lessonId) || lessons[0];
    }
    return lessons[0];
  }, [lessons, progress]);

  if (status === "error") {
    return (
      <section className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-red-700">
        Không thể tải dashboard học tập. Vui lòng kiểm tra backend và đăng nhập lại.
      </section>
    );
  }

  return (
    <section className="grid gap-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.18em] text-muted">Học tập</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-black uppercase leading-tight tracking-tight text-ink md:text-5xl">
          Chào mừng trở lại,
          <span className="block text-brand-700">tiếp tục khám phá bài học.</span>
        </h1>
      </div>

      {status === "loading" ? (
        <div className="grid gap-4 lg:grid-cols-[210px_minmax(0,1fr)]">
          <div className="h-48 animate-pulse rounded-[28px] bg-sidebar/90" />
          <div className="h-48 animate-pulse rounded-[28px] bg-white" />
        </div>
      ) : (
        <LearningHero
          lesson={currentLesson}
          progressRate={progress?.averageCompletionRate || 0}
          user={user}
        />
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wide text-ink">Nội dung học tập mới</h2>
          <p className="mt-1 text-sm font-medium text-muted">Bài học mới nhất và lộ trình đang sẵn sàng.</p>
        </div>
        <Link className="w-fit text-sm font-black uppercase tracking-wide text-muted hover:text-brand-700" to="/lessons">
          Tất cả
        </Link>
      </div>

      {status === "loading" ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div className="h-64 animate-pulse rounded-[28px] bg-white shadow-soft" key={item} />
          ))}
        </div>
      ) : (
        <LessonGrid lessons={lessons} />
      )}
    </section>
  );
}

export default DashboardPage;

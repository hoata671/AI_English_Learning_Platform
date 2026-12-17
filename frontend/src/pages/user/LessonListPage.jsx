import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getLessons } from "../../services/lessonService";

const levelLabels = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced"
};

function LessonListPage() {
  const [lessons, setLessons] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getLessons()
      .then((data) => {
        setLessons(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Lessons</p>
        <h1 className="mt-2 text-3xl font-bold">English Learning Modules</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Select a lesson to read the material and practice with linked exercises.
        </p>
      </div>

      {status === "loading" ? <p className="text-slate-600">Loading lessons...</p> : null}
      {status === "error" ? (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load lessons. Check that the backend and MongoDB Atlas are running.
        </p>
      ) : null}
      {status === "ready" && lessons.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-slate-600">
          No lessons yet. Add lessons through the API to start Phase 3 testing.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {lessons.map((lesson) => (
          <Link
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-500 hover:shadow-md"
            key={lesson.id}
            to={`/lessons/${lesson.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-semibold">{lesson.title}</h2>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {levelLabels[lesson.level] || lesson.level}
              </span>
            </div>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{lesson.content}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default LessonListPage;

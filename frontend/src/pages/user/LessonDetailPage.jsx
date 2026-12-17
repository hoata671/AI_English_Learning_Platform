import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import YouTubeEmbed from "../../components/lessons/YouTubeEmbed";
import { getLesson } from "../../services/lessonService";

function LessonDetailPage() {
  const { lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getLesson(lessonId)
      .then((data) => {
        setLesson(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [lessonId]);

  if (status === "loading") {
    return <p className="text-slate-600">Loading lesson...</p>;
  }

  if (status === "error" || !lesson) {
    return (
      <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        Could not load this lesson.
      </p>
    );
  }

  return (
    <section className="grid gap-8">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <Link className="text-sm font-semibold text-brand-700 hover:text-brand-600" to="/lessons">
          Back to lessons
        </Link>
        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">{lesson.level}</p>
            <h1 className="mt-2 text-3xl font-bold">{lesson.title}</h1>
          </div>
        </div>
        {lesson.youtubeUrl ? (
          <div className="mt-6">
            <YouTubeEmbed title={`${lesson.title} video`} url={lesson.youtubeUrl} />
          </div>
        ) : null}
        <div className="mt-6 whitespace-pre-line leading-8 text-slate-700">{lesson.content}</div>
      </div>

      <div>
        <h2 className="text-xl font-bold">Exercises</h2>
        <div className="mt-4 grid gap-4">
          {lesson.exercises.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-5 text-slate-600">
              No exercises linked to this lesson yet.
            </div>
          ) : null}
          {lesson.exercises.map((exercise, index) => (
            <Link
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-500 hover:shadow-md"
              key={exercise.id}
              to={`/exercises/${exercise.id}`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-brand-700">Exercise {index + 1}</p>
                  <h3 className="mt-1 font-semibold">{exercise.question}</h3>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {exercise.type}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LessonDetailPage;

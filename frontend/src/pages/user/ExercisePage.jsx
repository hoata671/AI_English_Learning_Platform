import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import AIResponseCard from "../../components/chatbot/AIResponseCard.jsx";
import { explainExercise, getAIErrorMessage } from "../../services/aiService";
import { getExercise, submitExercise } from "../../services/exerciseService";

function ExercisePage() {
  const { exerciseId } = useParams();
  const [exercise, setExercise] = useState(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [aiExplanation, setAiExplanation] = useState(null);
  const [status, setStatus] = useState("loading");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);

  useEffect(() => {
    getExercise(exerciseId)
      .then((data) => {
        setExercise(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [exerciseId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setResult(null);
    setAiExplanation(null);

    try {
      const data = await submitExercise(exerciseId, answer);
      setResult(data);
    } catch {
      setResult({ score: 0, feedback: "Could not submit this exercise.", isCorrect: false });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExplain = async () => {
    setIsExplaining(true);
    setAiExplanation(null);

    try {
      const data = await explainExercise({ exerciseId, userAnswer: answer });
      setAiExplanation(data);
    } catch (error) {
      setAiExplanation({
        message: getAIErrorMessage(error),
        fallback: true
      });
    } finally {
      setIsExplaining(false);
    }
  };

  if (status === "loading") {
    return <p className="text-muted">Loading exercise...</p>;
  }

  if (status === "error" || !exercise) {
    return (
      <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
        Could not load this exercise.
      </p>
    );
  }

  return (
    <section className="mx-auto grid max-w-3xl gap-6">
      <div className="rounded-[28px] border border-line bg-white p-6 shadow-soft">
        <Link className="text-sm font-bold text-brand-700 hover:text-brand-600" to={`/lessons/${exercise.lessonId}`}>
          Back to lesson
        </Link>
        <p className="mt-5 text-sm font-black uppercase tracking-wide text-brand-600">{exercise.type}</p>
        <h1 className="mt-2 text-2xl font-black text-ink">{exercise.question}</h1>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          {exercise.type === "multiple-choice" ? (
            <div className="grid gap-3">
              {exercise.options.map((option) => (
                <label
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 py-3 hover:border-brand-500"
                  key={option}
                >
                  <input
                    checked={answer === option}
                    className="h-4 w-4 accent-brand-700"
                    name="answer"
                    onChange={() => setAnswer(option)}
                    required
                    type="radio"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          ) : (
            <textarea
              className="min-h-40 rounded-2xl border border-line px-3 py-2 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Write your answer..."
              required
              value={answer}
            />
          )}

          <button
            className="rounded-2xl bg-sidebar px-4 py-3 font-black text-white hover:bg-sidebar/90 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Submitting..." : "Submit answer"}
          </button>
        </form>
      </div>

      {result ? (
        <div className="rounded-[28px] border border-line bg-white p-6 shadow-soft">
          <p className="text-sm font-black uppercase tracking-wide text-brand-600">Result</p>
          <h2 className="mt-2 text-3xl font-black text-ink">{result.score}/100</h2>
          <p className="mt-3 text-slate-700">{result.feedback}</p>
          <button
            className="mt-5 rounded-2xl border border-brand-600 px-4 py-2 text-sm font-black text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isExplaining}
            onClick={handleExplain}
            type="button"
          >
            {isExplaining ? "Explaining..." : "Giải thích bằng AI"}
          </button>
        </div>
      ) : null}

      <AIResponseCard response={aiExplanation} title="AI Exercise Explanation" />
    </section>
  );
}

export default ExercisePage;

import { useEffect, useState } from "react";

import { createExercise, deleteExercise, getExercises, updateExercise } from "../../services/exerciseService";
import { createLesson, deleteLesson, getLessons, updateLesson } from "../../services/lessonService";

const emptyLesson = { title: "", content: "", level: "beginner", youtubeUrl: "" };
const emptyExercise = {
  lessonId: "",
  question: "",
  type: "multiple-choice",
  optionsText: "",
  answer: "",
  feedbackType: "manual",
  manualFeedback: ""
};

function AdminContentPage() {
  const [lessons, setLessons] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [lessonForm, setLessonForm] = useState(emptyLesson);
  const [exerciseForm, setExerciseForm] = useState(emptyExercise);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [editingExerciseId, setEditingExerciseId] = useState(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("loading");

  const loadContent = async () => {
    setStatus("loading");
    const [lessonData, exerciseData] = await Promise.all([getLessons(), getExercises()]);
    setLessons(lessonData);
    setExercises(exerciseData);
    setExerciseForm((current) => ({ ...current, lessonId: current.lessonId || lessonData[0]?.id || "" }));
    setStatus("ready");
  };

  useEffect(() => {
    loadContent().catch(() => {
      setStatus("error");
      setMessage("Could not load content.");
    });
  }, []);

  const updateLessonField = (event) => {
    setLessonForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const updateExerciseField = (event) => {
    setExerciseForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleLessonSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      if (editingLessonId) {
        await updateLesson(editingLessonId, lessonForm);
      } else {
        await createLesson(lessonForm);
      }
      setLessonForm(emptyLesson);
      setEditingLessonId(null);
      await loadContent();
      setMessage(editingLessonId ? "Lesson updated." : "Lesson created.");
    } catch (error) {
      setMessage(error.response?.data?.detail || "Could not create lesson.");
    }
  };

  const handleExerciseSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const payload = {
        lessonId: exerciseForm.lessonId,
        question: exerciseForm.question,
        type: exerciseForm.type,
        options: exerciseForm.type === "multiple-choice" ? exerciseForm.optionsText.split("\n") : [],
        answer: exerciseForm.answer,
        feedbackType: exerciseForm.feedbackType,
        manualFeedback: exerciseForm.manualFeedback
      };
      if (editingExerciseId) {
        await updateExercise(editingExerciseId, payload);
      } else {
        await createExercise(payload);
      }
      setExerciseForm((current) => ({ ...emptyExercise, lessonId: current.lessonId }));
      setEditingExerciseId(null);
      await loadContent();
      setMessage(editingExerciseId ? "Exercise updated." : "Exercise created.");
    } catch (error) {
      setMessage(error.response?.data?.detail || "Could not create exercise.");
    }
  };

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Admin</p>
        <h1 className="mt-2 text-3xl font-bold">Lesson & Exercise Management</h1>
      </div>

      {message ? <p className="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</p> : null}
      {status === "loading" ? <p className="text-sm text-slate-600">Loading content...</p> : null}
      {status === "error" ? <p className="text-sm text-red-700">Admin permission is required.</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <form className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleLessonSubmit}>
          <h2 className="text-xl font-bold">Add Lesson</h2>
          <input className="rounded-md border border-slate-300 px-3 py-2" name="title" onChange={updateLessonField} placeholder="Title" required value={lessonForm.title} />
          <select className="rounded-md border border-slate-300 px-3 py-2" name="level" onChange={updateLessonField} value={lessonForm.level}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <input className="rounded-md border border-slate-300 px-3 py-2" name="youtubeUrl" onChange={updateLessonField} placeholder="YouTube URL (optional)" type="url" value={lessonForm.youtubeUrl} />
          <textarea className="min-h-40 rounded-md border border-slate-300 px-3 py-2" name="content" onChange={updateLessonField} placeholder="Lesson content" required value={lessonForm.content} />
          <button className="rounded-md bg-brand-700 px-4 py-2 font-semibold text-white" type="submit">
            {editingLessonId ? "Update lesson" : "Add lesson"}
          </button>
          {editingLessonId ? (
            <button className="rounded-md border border-slate-300 px-4 py-2 font-semibold" onClick={() => { setEditingLessonId(null); setLessonForm(emptyLesson); }} type="button">
              Cancel edit
            </button>
          ) : null}
        </form>

        <form className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleExerciseSubmit}>
          <h2 className="text-xl font-bold">{editingExerciseId ? "Edit Exercise" : "Add Exercise"}</h2>
          <select className="rounded-md border border-slate-300 px-3 py-2" name="lessonId" onChange={updateExerciseField} required value={exerciseForm.lessonId}>
            <option value="">Select lesson</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
          <input className="rounded-md border border-slate-300 px-3 py-2" name="question" onChange={updateExerciseField} placeholder="Question" required value={exerciseForm.question} />
          <select className="rounded-md border border-slate-300 px-3 py-2" name="type" onChange={updateExerciseField} value={exerciseForm.type}>
            <option value="multiple-choice">Multiple choice</option>
            <option value="essay">Essay</option>
          </select>
          {exerciseForm.type === "multiple-choice" ? (
            <textarea className="min-h-24 rounded-md border border-slate-300 px-3 py-2" name="optionsText" onChange={updateExerciseField} placeholder="One option per line" required value={exerciseForm.optionsText} />
          ) : null}
          <input className="rounded-md border border-slate-300 px-3 py-2" name="answer" onChange={updateExerciseField} placeholder="Correct answer" required value={exerciseForm.answer} />
          <textarea className="min-h-20 rounded-md border border-slate-300 px-3 py-2" name="manualFeedback" onChange={updateExerciseField} placeholder="Manual feedback" value={exerciseForm.manualFeedback} />
          <button className="rounded-md bg-brand-700 px-4 py-2 font-semibold text-white" type="submit">
            {editingExerciseId ? "Update exercise" : "Add exercise"}
          </button>
          {editingExerciseId ? (
            <button className="rounded-md border border-slate-300 px-4 py-2 font-semibold" onClick={() => { setEditingExerciseId(null); setExerciseForm(emptyExercise); }} type="button">
              Cancel edit
            </button>
          ) : null}
        </form>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold">Lessons</h2>
          <div className="mt-4 grid gap-3">
            {lessons.map((lesson) => (
              <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-3" key={lesson.id}>
                <div>
                  <p className="font-semibold">{lesson.title}</p>
                  <p className="text-sm text-slate-500">{lesson.level}</p>
                </div>
                <div className="flex gap-3">
                  <button className="text-sm font-semibold text-brand-700" onClick={() => { setEditingLessonId(lesson.id); setLessonForm({ title: lesson.title, content: lesson.content, level: lesson.level, youtubeUrl: lesson.youtubeUrl || "" }); }} type="button">
                    Edit
                  </button>
                  <button className="text-sm font-semibold text-red-700" onClick={() => deleteLesson(lesson.id).then(loadContent)} type="button">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold">Exercises</h2>
          <div className="mt-4 grid gap-3">
            {exercises.map((exercise) => (
              <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-3" key={exercise.id}>
                <div>
                  <p className="font-semibold">{exercise.question}</p>
                  <p className="text-sm text-slate-500">{exercise.type}</p>
                </div>
                <div className="flex gap-3">
                  <button className="text-sm font-semibold text-brand-700" onClick={() => { setEditingExerciseId(exercise.id); setExerciseForm({ lessonId: exercise.lessonId, question: exercise.question, type: exercise.type, optionsText: exercise.options.join("\n"), answer: exercise.answer, feedbackType: exercise.feedbackType, manualFeedback: exercise.manualFeedback }); }} type="button">
                    Edit
                  </button>
                  <button className="text-sm font-semibold text-red-700" onClick={() => deleteExercise(exercise.id).then(loadContent)} type="button">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminContentPage;

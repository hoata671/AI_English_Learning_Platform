function HomePage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Project Initialization</p>
        <h1 className="mt-3 text-4xl font-bold">Hello from STAR ENGLISH</h1>
        <p className="mt-4 max-w-2xl text-slate-600">
          React, Vite, TailwindCSS, React Router, Axios, FastAPI, MongoDB, and OpenAI are ready for the next phases.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Frontend</h2>
          <p className="mt-2 text-sm text-slate-600">Vite React app with routing and TailwindCSS.</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Backend</h2>
          <p className="mt-2 text-sm text-slate-600">FastAPI app with health endpoints.</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Database</h2>
          <p className="mt-2 text-sm text-slate-600">Motor-based MongoDB connection setup.</p>
        </div>
      </div>
    </section>
  );
}

export default HomePage;


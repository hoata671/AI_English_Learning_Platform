import { useEffect, useState } from "react";

import httpClient from "../../api/httpClient";

function HealthPage() {
  const [health, setHealth] = useState({ status: "loading", message: "Checking API..." });

  useEffect(() => {
    httpClient
      .get("/health")
      .then((response) => setHealth(response.data))
      .catch(() =>
        setHealth({
          status: "error",
          message: "Backend is not reachable. Start FastAPI on http://localhost:8000."
        })
      );
  }, []);

  return (
    <section className="max-w-2xl rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-bold">API Health</h1>
      <p className="mt-4 text-slate-600">{health.message}</p>
      <p className="mt-3 text-sm font-semibold text-brand-700">Status: {health.status}</p>
    </section>
  );
}

export default HealthPage;

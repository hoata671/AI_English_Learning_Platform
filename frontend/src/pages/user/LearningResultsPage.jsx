import { useEffect, useState } from "react";

import LearningResultDetailModal from "../../components/tables/LearningResultDetailModal.jsx";
import LearningResultsTable from "../../components/tables/LearningResultsTable.jsx";
import UpdateScoreModal from "../../components/tables/UpdateScoreModal.jsx";
import { deleteResult, getAllResults, getMyResults, updateResultScore } from "../../services/resultService";
import { useAuth } from "../../store/AuthContext";

function LearningResultsPage() {
  const { user } = useAuth();
  const isAdmin = ["admin", "instructor"].includes(user?.role);
  const [results, setResults] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [scoreTarget, setScoreTarget] = useState(null);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  const loadResults = () => {
    setStatus("loading");
    const request = isAdmin ? getAllResults() : getMyResults();
    request
      .then((data) => {
        setResults(data);
        setStatus("ready");
      })
      .catch(() => {
        setStatus("error");
        setMessage("Could not load learning results.");
      });
  };

  useEffect(() => {
    loadResults();
  }, [isAdmin]);

  const handleDelete = async (resultId) => {
    if (!isAdmin) {
      return;
    }

    await deleteResult(resultId);
    loadResults();
  };

  const handleUpdateScore = async (resultId, payload) => {
    await updateResultScore(resultId, payload);
    setScoreTarget(null);
    loadResults();
  };

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.18em] text-muted">Learning Results</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-ink md:text-4xl">
          Track academic performance
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          Review submitted exercises, scores, AI explanations, and progress snapshots.
        </p>
      </div>

      {message ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p> : null}
      {status === "loading" ? (
        <div className="h-64 animate-pulse rounded-[28px] border border-line bg-white shadow-soft" />
      ) : (
        <LearningResultsTable
          isAdmin={isAdmin}
          onDelete={handleDelete}
          onUpdateScore={setScoreTarget}
          onView={setSelectedResult}
          results={results}
        />
      )}

      <LearningResultDetailModal result={selectedResult} onClose={() => setSelectedResult(null)} />
      <UpdateScoreModal
        onClose={() => setScoreTarget(null)}
        onSubmit={handleUpdateScore}
        result={scoreTarget}
      />
    </section>
  );
}

export default LearningResultsPage;

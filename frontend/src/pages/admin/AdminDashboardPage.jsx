import { Activity, BookOpen, ClipboardCheck, GraduationCap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import AnalyticsCard from "../../components/analytics/AnalyticsCard";
import ParticipationChart from "../../components/analytics/ParticipationChart";
import RecentLessonsTable from "../../components/tables/RecentLessonsTable";
import { getAnalytics } from "../../services/adminService";
import { getLessons } from "../../services/lessonService";

function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    Promise.all([getAnalytics(), getLessons()])
      .then(([analyticsData, lessonData]) => {
        setAnalytics(analyticsData);
        setLessons(lessonData);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const cards = useMemo(() => {
    if (!analytics) {
      return [];
    }

    return [
      {
        label: "Total learners",
        value: analytics.totalLearners,
        growth: analytics.participationRate || 0,
        helper: "active participation",
        icon: GraduationCap,
        accent: "cyan"
      },
      {
        label: "Total lessons",
        value: analytics.totalLessons,
        growth: Math.min(100, analytics.totalLessons * 3),
        helper: "content library",
        icon: BookOpen,
        accent: "blue"
      },
      {
        label: "Exercise attempts",
        value: analytics.totalSubmissions,
        growth: Math.min(100, analytics.averageScore || 0),
        helper: `${analytics.averageScore || 0}/100 avg score`,
        icon: ClipboardCheck,
        accent: "purple"
      },
      {
        label: "AI interactions",
        value: analytics.totalAIInteractions || 0,
        growth: Math.min(100, analytics.averageCompletionRate || 0),
        helper: `${analytics.averageCompletionRate || 0}% avg progress`,
        icon: Activity,
        accent: "cyan"
      }
    ];
  }, [analytics]);

  if (status === "error") {
    return (
      <section className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
        Could not load admin dashboard. Admin or instructor role is required.
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Admin Dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Learning analytics overview
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Monitor learners, lesson content, exercise attempts, and participation trends in one focused workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="rounded-2xl border border-line bg-white px-4 py-2 text-sm font-bold text-ink shadow-sm" to="/admin/users">
            Manage users
          </Link>
          <Link className="rounded-2xl bg-sidebar px-4 py-2 text-sm font-bold text-white shadow-soft" to="/admin/content">
            Add content
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {status === "loading"
          ? [1, 2, 3, 4].map((item) => (
              <div className="h-36 animate-pulse rounded-2xl border border-line bg-white shadow-soft" key={item} />
            ))
          : cards.map((card) => <AnalyticsCard key={card.label} {...card} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <RecentLessonsTable lessons={lessons} />
        <div className="grid gap-6">
          <ParticipationChart rate={analytics?.participationRate || 0} />
          <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <p className="text-sm font-semibold text-muted">Recent Activity</p>
            <h2 className="mt-1 text-xl font-bold text-ink">Live learning feed</h2>
            <div className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-2">
              {(analytics?.recentActivities || []).length === 0 ? (
                <p className="rounded-2xl bg-surface p-4 text-sm text-muted">No activity logs yet.</p>
              ) : (
                analytics.recentActivities.map((activity) => (
                  <div className="relative pl-5" key={activity.id}>
                    <span className="absolute left-0 top-2 h-2.5 w-2.5 rounded-full bg-primary" />
                    <p className="text-sm font-bold text-ink">{activity.description}</p>
                    <p className="mt-1 text-xs capitalize text-muted">{activity.type}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}

export default AdminDashboardPage;


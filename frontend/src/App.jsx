import { AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { useLocation } from "react-router-dom";

import FloatingChat from "./components/chatbot/FloatingChat.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import PageTransition from "./components/shared/PageTransition.jsx";
import { useAuth } from "./store/AuthContext";
import AdminRoute from "./routes/AdminRoute.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

const AdminContentPage = lazy(() => import("./pages/admin/AdminContentPage.jsx"));
const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage.jsx"));
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage.jsx"));
const DashboardPage = lazy(() => import("./pages/user/DashboardPage.jsx"));
const ExercisePage = lazy(() => import("./pages/user/ExercisePage.jsx"));
const HealthPage = lazy(() => import("./pages/shared/HealthPage.jsx"));
const HomePage = lazy(() => import("./pages/shared/HomePage.jsx"));
const LessonDetailPage = lazy(() => import("./pages/user/LessonDetailPage.jsx"));
const LessonListPage = lazy(() => import("./pages/user/LessonListPage.jsx"));
const LearningResultsPage = lazy(() => import("./pages/user/LearningResultsPage.jsx"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage.jsx"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage.jsx"));


function App() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const page = (element) => (
    <PageTransition>
      <Suspense fallback={<div className="rounded-2xl border border-line bg-white p-6 text-muted shadow-soft">Loading...</div>}>
        {element}
      </Suspense>
    </PageTransition>
  );
  const publicPage = (element) => (
    <div className="min-h-screen bg-surface text-ink">
      <header className="border-b border-line bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-lg font-bold text-sidebar">
            STAR ENGLISH
          </Link>
          <div className="flex items-center gap-3 text-sm font-semibold">
            <Link className="text-muted hover:text-ink" to="/health">
              API Health
            </Link>
            <Link className="rounded-2xl bg-sidebar px-4 py-2 text-white hover:bg-sidebar/90" to="/login">
              Login
            </Link>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{page(element)}</main>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      <AnimatePresence mode="wait">
        <Routes key={location.pathname} location={location}>
          <Route path="/" element={publicPage(<HomePage />)} />
          <Route path="/health" element={publicPage(<HealthPage />)} />
          <Route path="/login" element={publicPage(<LoginPage />)} />
          <Route path="/register" element={publicPage(<RegisterPage />)} />
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={page(<DashboardPage />)} />
              <Route path="/dashboard/results" element={page(<LearningResultsPage />)} />
              <Route path="/lessons" element={page(<LessonListPage />)} />
              <Route path="/lessons/:lessonId" element={page(<LessonDetailPage />)} />
              <Route path="/exercises/:exerciseId" element={page(<ExercisePage />)} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={page(<AdminDashboardPage />)} />
                <Route path="/admin/users" element={page(<AdminUsersPage />)} />
                <Route path="/admin/content" element={page(<AdminContentPage />)} />
                <Route path="/admin/exercises" element={page(<AdminContentPage />)} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AnimatePresence>
      {isAuthenticated ? <FloatingChat /> : null}
    </div>
  );
}

export default App;

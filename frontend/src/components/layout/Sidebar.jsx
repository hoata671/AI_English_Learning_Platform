import { memo } from "react";
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  LineChart,
  Sparkles,
  Users,
  X
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { NavLink } from "react-router-dom";

import { useAuth } from "../../store/AuthContext";

const learnerItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Lessons and Exercises", path: "/lessons", icon: BookOpen },
  { label: "Track academic performance", path: "/dashboard/results", icon: LineChart }
];

const adminItems = [
  { label: "Admin Dashboard", path: "/admin", icon: BarChart3 },
  { label: "User Management", path: "/admin/users", icon: Users },
  { label: "Content Management", path: "/admin/content", icon: GraduationCap },
  { label: "Exercise Management", path: "/admin/exercises", icon: ClipboardList }
];

function SidebarContent({ onNavigate }) {
  const { logout, user } = useAuth();
  const isAdmin = ["admin", "instructor"].includes(user?.role);
  const menuItems = isAdmin ? [...learnerItems, ...adminItems] : learnerItems;

  return (
    <div className="flex h-full flex-col bg-sidebar text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 text-primary">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="text-base font-bold tracking-wide">STAR ENGLISH</p>
            <p className="text-xs text-slate-400">AI Learning LMS</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {menuItems.map((item) => (
          <NavLink
            className="relative block"
            end={item.path === "/admin" || item.path === "/dashboard"}
            key={`${item.label}-${item.path}`}
            onClick={onNavigate}
            to={item.path}
          >
            {({ isActive }) => (
              <motion.div
                className={`relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition-colors ${
                  isActive ? "text-white" : "text-slate-300 hover:text-white"
                }`}
                transition={{ duration: 0.18, ease: "easeOut" }}
                whileHover={{ x: 4 }}
              >
                {isActive ? (
                  <motion.span
                    className="absolute inset-0 rounded-2xl bg-white/10"
                    layoutId="sidebar-active"
                    transition={{ duration: 0.22, ease: "easeOut" }}
                  />
                ) : null}
                <item.icon className="relative z-10" size={18} />
                <span className="relative z-10">{item.label}</span>
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <motion.button
          className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          onClick={logout}
          transition={{ duration: 0.18, ease: "easeOut" }}
          type="button"
          whileHover={{ x: 4 }}
        >
          <LogOut size={18} />
          Log out
        </motion.button>
        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/20 text-sm font-bold text-primary">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs capitalize text-slate-400">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const MemoizedSidebarContent = memo(SidebarContent);

function Sidebar({ isMobileOpen, onClose, onOpen }) {
  return (
    <>
      <button
        className="fixed left-4 top-4 z-40 grid h-10 w-10 place-items-center rounded-2xl border border-line bg-white text-ink shadow-soft lg:hidden"
        onClick={onOpen}
        type="button"
      >
        <Menu size={20} />
      </button>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 overflow-hidden lg:block">
        <MemoizedSidebarContent />
      </aside>

      <AnimatePresence>
        {isMobileOpen ? (
          <>
            <motion.div
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              animate={{ x: 0 }}
              className="fixed inset-y-0 left-0 z-50 w-[min(320px,86vw)] overflow-hidden lg:hidden"
              exit={{ x: "-100%" }}
              initial={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            >
              <button
                className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-white"
                onClick={onClose}
                type="button"
              >
                <X size={18} />
              </button>
              <MemoizedSidebarContent onNavigate={onClose} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export default memo(Sidebar);

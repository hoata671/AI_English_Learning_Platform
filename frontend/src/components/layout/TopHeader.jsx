import { memo } from "react";

import HeaderSearch from "../shared/HeaderSearch.jsx";
import NotificationDropdown from "../shared/NotificationDropdown.jsx";
import { useAuth } from "../../store/AuthContext";

function TopHeader() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-surface/85 backdrop-blur-xl">
      <div className="flex min-h-20 flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="lg:pl-0 pl-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">STAR ENGLISH</h1>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <HeaderSearch />

          <NotificationDropdown />

          <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-sidebar text-sm font-bold text-primary">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">{user?.name || "Learner"}</p>
              <p className="truncate text-xs capitalize text-muted">{user?.role || "user"}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default memo(TopHeader);

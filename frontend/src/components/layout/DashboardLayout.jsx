import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar.jsx";
import TopHeader from "./TopHeader.jsx";

function DashboardLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Sidebar
        isMobileOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        onOpen={() => setIsMobileOpen(true)}
      />
      <div className="min-h-screen lg:pl-72">
        <TopHeader />
        <main className="mx-auto w-full max-w-7xl px-5 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;


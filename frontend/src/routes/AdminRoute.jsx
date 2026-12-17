import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../store/AuthContext";

function AdminRoute() {
  const { user } = useAuth();

  if (!["admin", "instructor"].includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;

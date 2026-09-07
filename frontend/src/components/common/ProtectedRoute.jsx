import { Navigate, Outlet } from "react-router-dom";

const ROLE_PATHS = {
  admin: "/admin",
  manager: "/admin",
  receptionist: "/receptionist",
  housekeeping: "/housekeeping",
  maintenance: "/maintenance",
  guest: "/guest",
};

export default function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />;
  }

  let user;
  try {
    user = JSON.parse(storedUser);
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirectPath = ROLE_PATHS[user.role] || "/login";
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}

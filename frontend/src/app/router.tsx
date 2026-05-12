import { createBrowserRouter, Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import DepartmentPage from "../pages/DepartmentPage";
import SubDepartmentPage from "../pages/SubDepartmentPage";
import AdminPage from "../pages/AdminPage";
import UserManagementPage from "../pages/UserManagementPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminProtectedRoute from "../components/AdminProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/admin/users" replace />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/dashboard", element: <DashboardPage /> },
      { path: "/department/:id", element: <DepartmentPage /> },
      { path: "/department/:id/sub/:subId", element: <SubDepartmentPage /> },
      { path: "/admin", element: <AdminPage /> },
    ],
  },
  {
    element: <AdminProtectedRoute />,
    children: [
      { path: "/admin/users", element: <UserManagementPage /> },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);


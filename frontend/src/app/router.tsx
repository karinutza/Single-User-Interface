import { createBrowserRouter } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import DepartmentPage from "../pages/DepartmentPage";
import SubDepartmentPage from "../pages/SubDepartmentPage";
import AdminPage from "../pages/AdminPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProtectedRoute from "../components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/", element: <DashboardPage /> },
      { path: "/department/:id", element: <DepartmentPage /> },
      { path: "/department/:id/sub/:subId", element: <SubDepartmentPage /> },
      { path: "/admin", element: <AdminPage /> },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

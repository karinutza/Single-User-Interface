import { createFileRoute, redirect } from "@tanstack/react-router";
import DepartmentPage from "../pages/department/DepartmentPage";

export const Route = createFileRoute("/departement")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) throw redirect({ to: "/login" });
  },
  component: DepartmentPage,
});

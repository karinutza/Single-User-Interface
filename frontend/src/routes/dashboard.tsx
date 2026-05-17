import { createFileRoute, redirect } from "@tanstack/react-router";
import DashboardPage from "../pages/DashboardPage";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) throw redirect({ to: "/login" });
  },
  component: DashboardPage,
});

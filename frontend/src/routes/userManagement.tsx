import { createFileRoute, redirect } from "@tanstack/react-router";
import UserManagementPage from "../pages/user-management/UserManagementPage";

export const Route = createFileRoute("/userManagement")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) throw redirect({ to: "/login" });
  },
  component: UserManagementPage,
});

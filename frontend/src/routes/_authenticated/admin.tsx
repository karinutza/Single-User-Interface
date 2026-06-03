import { createFileRoute, redirect } from "@tanstack/react-router";
import AdminPage from "../../pages/admin/AdminPage";
import type { User } from "../../features/users/types";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: (search.tab as string) || undefined,
  }),
  beforeLoad: ({
    context,
  }: {
    context: { auth: { isAuthenticated: boolean; user: User | null } };
  }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: "/login" });
    }
    if (context.auth.user?.role !== "admin") {
      throw redirect({ to: "/" });
    }
  },
  component: AdminPage,
});

import { createFileRoute, redirect } from "@tanstack/react-router";
import HistoryActivityPage from "../pages/history/HistoryActivityPage";

export const Route = createFileRoute("/history")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) throw redirect({ to: "/login" });
  },
  component: HistoryActivityPage,
});

import { createFileRoute } from "@tanstack/react-router";
import T2ReportingPage from "../pages/t2-reporting/T2ReportingPage";

export const Route = createFileRoute("/t2-reporting")({
  component: T2ReportingPage,
});

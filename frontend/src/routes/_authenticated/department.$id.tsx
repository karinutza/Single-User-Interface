import { createFileRoute } from "@tanstack/react-router";
import DepartmentPage from "../../pages/department/DepartmentPage";

export const Route = createFileRoute("/_authenticated/department/$id")({
  component: DepartmentPage,
  validateSearch: (search: Record<string, unknown>) => ({
    category: search.category != null ? Number(search.category) : undefined,
  }),
});

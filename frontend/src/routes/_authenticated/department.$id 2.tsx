import { createFileRoute } from "@tanstack/react-router";
import DepartmentPage from "../../pages/DepartmentPage";

export const Route = createFileRoute("/_authenticated/department/$id 2")({
  component: DepartmentPage,
});

import { createFileRoute } from "@tanstack/react-router";
import SubDepartmentDetailPage from "../pages/subdepartment/SubDepartmentDetailPage";

export const Route = createFileRoute("/subdepartment/$id 2")({
  component: SubDepartmentDetailPage,
});

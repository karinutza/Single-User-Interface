import { createFileRoute } from "@tanstack/react-router";
import SubDepartmentPage from "../../pages/subdepartment/SubDepartmentPage";

export const Route = createFileRoute(
  "/_authenticated/department/$id/sub/$subId",
)({
  component: SubDepartmentPage,
});

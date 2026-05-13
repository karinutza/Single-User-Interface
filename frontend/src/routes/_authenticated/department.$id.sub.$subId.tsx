import { createFileRoute } from "@tanstack/react-router";
import SubDepartmentPage from "../../pages/SubDepartmentPage";

export const Route = createFileRoute(
  "/_authenticated/department/$id/sub/$subId",
)({
  component: SubDepartmentPage,
});

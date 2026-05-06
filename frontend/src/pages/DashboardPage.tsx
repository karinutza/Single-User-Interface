import { useNavigate } from "react-router-dom";
import DepartmentCard from "../features/departments/components/DepartmentCard";
import { MOCK_DEPARTMENTS } from "../features/departments/types";
import { ROUTES } from "../lib/constants";
import "./DashboardPage.css";

export default function DashboardPage() {
  const navigate = useNavigate();

  return (
    <main className="dashboard">
      <h1 className="dashboard__title">Applications</h1>
      <div className="dashboard__grid">
        {MOCK_DEPARTMENTS.map((dept) => (
          <DepartmentCard
            key={dept.id}
            department={dept}
            onClick={() => navigate(ROUTES.DEPARTMENT(dept.id))}
          />
        ))}
      </div>
    </main>
  );
}

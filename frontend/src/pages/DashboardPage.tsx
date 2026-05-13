import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import DepartmentCard from "../features/departments/components/DepartmentCard";
import { getDepartments } from "../features/departments/api";
import { getApps } from "../features/apps/api";
import { nestDepartments } from "../features/departments/types";
import type { DepartmentWithEntries } from "../features/departments/types";
import "./DashboardPage.css";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<DepartmentWithEntries[]>([]);

  useEffect(() => {
    async function load() {
      const [depts, apps] = await Promise.all([getDepartments(), getApps()]);
      const roots = nestDepartments(depts);
      const withEntries: DepartmentWithEntries[] = roots.map((dept) => ({
        ...dept,
        entries: apps.filter((a) => a.departmentId === dept.id),
      }));
      setDepartments(withEntries);
    }
    load();
  }, []);

  return (
    <main className="dashboard">
      <h1 className="dashboard__title">Applications</h1>
      <div className="dashboard__grid">
        {departments.map((dept) => (
          <DepartmentCard
            key={dept.id}
            department={dept}
            onClick={() =>
              navigate({
                to: "/department/$id",
                params: { id: String(dept.id) },
              })
            }
          />
        ))}
      </div>
    </main>
  );
}

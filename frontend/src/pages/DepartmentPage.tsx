import { useEffect, useState } from "react";
import { getDepartments } from "../features/departments/api";
import type { Department } from "../features/departments/types";

export default function DepartmentPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDepartments()
      .then(setDepartments)
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Failed to load departments",
        ),
      )
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <p>Loading departments...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Departments</h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "1rem",
          marginTop: "1rem",
        }}
      >
        {departments.map((dept) => (
          <div
            key={dept.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3 style={{ margin: 0 }}>{dept.name}</h3>
            {dept.description && (
              <p
                style={{
                  margin: "0.5rem 0 0",
                  color: "#666",
                  fontSize: "0.9rem",
                }}
              >
                {dept.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

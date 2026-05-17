import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearch } from "@tanstack/react-router";
import { getDepartments, getDepartment } from "../../features/departments/api";
import { getCategories } from "../../features/categories/api";
import type { Department } from "../../features/departments/types";
import type { Category } from "../../features/categories/types";
import "./DepartmentPage.css";

export default function DepartmentPage() {
  const { id } = useParams({ from: "/_authenticated/department/$id" });
  const search = useSearch({ from: "/_authenticated/department/$id" });
  const selectedCategoryId = (search as { category?: number }).category;
  const navigate = useNavigate();

  const deptId = parseInt(id, 10);

  const [dept, setDept] = useState<Department | null>(null);
  const [allDepts, setAllDepts] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(
    selectedCategoryId ?? null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([getDepartment(deptId), getDepartments(), getCategories()])
      .then(([d, all, cats]) => {
        setDept(d);
        setAllDepts(all);
        setCategories(cats.filter((c) => c.isActive));
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      )
      .finally(() => setIsLoading(false));
  }, [deptId]);

  // Sync activeCategoryId when URL param changes
  useEffect(() => {
    setActiveCategoryId(selectedCategoryId ?? null);
  }, [selectedCategoryId]);

  const children = allDepts.filter((d) => d.parentId === deptId);

  const handleCategorySelect = (categoryId: number | null) => {
    setActiveCategoryId(categoryId);
    navigate({
      to: "/department/$id",
      params: { id },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      search: categoryId != null ? { category: categoryId } : ({} as any),
    });
  };

  if (isLoading) return <div className="dept-page__loading">Loading...</div>;
  if (error) return <div className="dept-page__error">{error}</div>;
  if (!dept) return null;

  return (
    <div className="dept-page">
      {/* Header */}
      <div className="dept-page__header">
        <button
          className="dept-page__back"
          onClick={() => navigate({ to: "/dashboard" })}
        >
          ← Back
        </button>
        <div>
          <h1 className="dept-page__title">{dept.name}</h1>
          {dept.description && (
            <p className="dept-page__description">{dept.description}</p>
          )}
        </div>
      </div>

      {/* Sub-departments */}
      {children.length > 0 && (
        <section className="dept-page__section">
          <h2 className="dept-page__section-title">Sub-departments</h2>
          <div className="dept-page__subdept-grid">
            {children.map((child) => (
              <button
                key={child.id}
                className="dept-page__subdept-card"
                onClick={() =>
                  navigate({
                    to: "/department/$id",
                    params: { id: String(child.id) },
                    search: { category: undefined },
                  })
                }
              >
                <span className="dept-page__subdept-name">{child.name}</span>
                <span className="dept-page__subdept-arrow">→</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Category filter — segmented control, leaf depts only */}
      {categories.length > 0 && children.length === 0 && (
        <section className="dept-page__section">
          <div className="dept-page__segment">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`dept-page__segment-btn${activeCategoryId === cat.id ? " dept-page__segment-btn--active" : ""}`}
                onClick={() => handleCategorySelect(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Entries / apps area */}
      <section className="dept-page__section">
        <div className="dept-page__entries-placeholder">
          <span className="dept-page__entries-icon">🚀</span>
          <p>
            {activeCategoryId != null
              ? `${categories.find((c) => c.id === activeCategoryId)?.name ?? "Category"} apps will appear here.`
              : "Apps for this department will appear here."}
          </p>
          <small>Entries module coming soon.</small>
        </div>
      </section>
    </div>
  );
}

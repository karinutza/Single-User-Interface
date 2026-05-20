import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearch } from "@tanstack/react-router";
import { getDepartments, getDepartment } from "../features/departments/api";
import { getCategories } from "../features/categories/api";
import { getEntriesByDepartment } from "../features/entries/api";
import type { Department } from "../features/departments/types";
import type { Category } from "../features/categories/types";
import type { Entry } from "../features/entries/types";
import "../styles/DepartmentPage.css";

export default function DepartmentPage() {
  const { id } = useParams({ from: "/_authenticated/department/$id" });
  const search = useSearch({ from: "/_authenticated/department/$id" });
  const selectedCategoryId = (search as { category?: number }).category;
  const navigate = useNavigate();

  const deptId = parseInt(id, 10);

  const [dept, setDept] = useState<Department | null>(null);
  const [allDepts, setAllDepts] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(
    selectedCategoryId ?? null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([getDepartment(deptId), getDepartments(), getCategories(), getEntriesByDepartment(deptId)])
      .then(([d, all, cats, ents]) => {
        setDept(d);
        setAllDepts(all);
        setCategories(cats.filter((c) => c.isActive));
        setEntries(ents);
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
      {/* Top Header */}
      <div className="dept-page__top-header">
        <div>
          <h1 className="dept-page__main-title">Department</h1>
          <p className="dept-page__main-subtitle">Access company tools, departments, and resources</p>
        </div>
        <button className="dept-page__edit-btn">Edit</button>
      </div>

      {/* Main content: two-column layout */}
      <div className="dept-page__container">
        {/* Left column */}
        <div className="dept-page__left">
          {/* Department card */}
          <div className="dept-page__dept-card">
            {dept.imageUrl && (
              <img src={dept.imageUrl} alt={dept.name} className="dept-page__card-image" />
            )}
            <div className="dept-page__card-content">
              <h2 className="dept-page__card-title">{dept.name}</h2>
              {dept.description && (
                <p className="dept-page__card-desc">{dept.description}</p>
              )}
            </div>
          </div>

          {/* Category filter */}
          {categories.length > 0 && children.length === 0 && (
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
          )}

          {/* Entries / apps grid */}
          <div className="dept-page__entries-grid">
            {entries.length > 0 ? (
              <div className="dept-page__entries-cards">
                {entries
                  .filter((e) => !activeCategoryId || e.categoryId === activeCategoryId)
                  .map((entry) => (
                    <a
                      key={entry.id}
                      href={entry.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dept-page__entry-card"
                    >
                      <div className="dept-page__entry-logo">
                        {entry.logoUrl ? (
                          <img src={entry.logoUrl} alt={entry.name} />
                        ) : (
                          <span>📱</span>
                        )}
                      </div>
                      <div className="dept-page__entry-content">
                        <h3 className="dept-page__entry-name">{entry.name}</h3>
                        <p className="dept-page__entry-desc">{entry.description}</p>
                      </div>
                      <span className="dept-page__entry-arrow">→</span>
                    </a>
                  ))}
              </div>
            ) : (
              <div className="dept-page__entries-placeholder">
                <span className="dept-page__entries-icon">🚀</span>
                <p>
                  {activeCategoryId != null
                    ? `${categories.find((c) => c.id === activeCategoryId)?.name ?? "Category"} apps will appear here.`
                    : "Apps for this department will appear here."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="dept-page__right">
          {/* Subdepartments */}
          {children.length > 0 && (
            <section className="dept-page__subdepts-section">
              <div className="dept-page__subdepts-header">
                <h2 className="dept-page__subdepts-title">Subdepartments</h2>
                <span className="dept-page__subdepts-count">{children.length}</span>
              </div>
              <div className="dept-page__subdepts-grid">
                {children.map((child) => (
                  <button
                    key={child.id}
                    className="dept-page__subdept-card-new"
                    onClick={() =>
                      navigate({
                        to: "/department/$id",
                        params: { id: String(child.id) },
                        search: { category: undefined },
                      })
                    }
                  >
                    {child.imageUrl && (
                      <img src={child.imageUrl} alt={child.name} className="dept-page__subdept-bg" />
                    )}
                    <div className="dept-page__subdept-overlay">
                      <h3 className="dept-page__subdept-name">{child.name}</h3>
                      {child.description && (
                        <p className="dept-page__subdept-desc">{child.description}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

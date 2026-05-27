import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import DepartmentCard from "../../features/departments/components/DepartmentCard";
import type { Department } from "../../features/departments/types";
import { getDepartments } from "../../features/departments/api";
import { getCategories } from "../../features/categories/api";
import type { Category } from "../../features/categories/types";
import { useAuth } from "../../features/auth/hooks";
import { isAdmin } from "../../lib/utils";
import "./DashboardPage.css";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const admin = isAdmin(user);

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/login" });
  };

  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const [navigating, setNavigating] = useState(false);

  const navigateTo = (fn: () => void) => {
    setNavigating(true);
    setTimeout(fn, 320);
  };

  useEffect(() => {
    Promise.all([getDepartments(), getCategories()])
      .then(([depts, cats]) => {
        setDepartments(depts);
        setCategories(cats.filter((c) => c.isActive));
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const rootDepartments = departments
    .filter((d) => d.parentId == null)
    .sort((a, b) => {
      if (a.name.toLowerCase() === "general") return -1;
      if (b.name.toLowerCase() === "general") return 1;
      return 0;
    });

  const handleCardClick = (dept: Department) => {
    if (dept.name.toLowerCase() === "admin") {
      if (admin) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        navigateTo(() => navigate({ to: "/admin", search: {} as any }));
      } else {
        setShowAccessDenied(true);
      }
      return;
    }
    navigateTo(() =>
      navigate({
        to: "/department/$id",
        params: { id: String(dept.id) },
        search: { category: undefined },
      }),
    );
  };

  const ADMIN_TAB_MAP: Record<string, string> = {
    "user management": "users",
    "department management": "departments",
    "activity history": "history",
  };

  const handleChildClick = (child: Department) => {
    const parent = departments.find((d) => d.id === child.parentId);
    if (parent?.name.toLowerCase() === "admin") {
      if (!admin) {
        setShowAccessDenied(true);
        return;
      }
      const tab = ADMIN_TAB_MAP[child.name.toLowerCase()] ?? "departments";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      navigateTo(() => navigate({ to: "/admin", search: { tab } as any }));
      return;
    }
    navigateTo(() =>
      navigate({
        to: "/department/$id",
        params: { id: String(child.id) },
        search: { category: undefined },
      }),
    );
  };

  const handleCategoryClick = (
    deptId: number,
    categoryId: number,
    _categoryName: string,
  ) => {
    navigateTo(() =>
      navigate({
        to: "/department/$id",
        params: { id: String(deptId) },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        search: { category: categoryId } as any,
      }),
    );
  };

  return (
    <main className={`dashboard${navigating ? " dashboard--navigating" : ""}`}>
      <div className="dashboard__header">
        <h1 className="dashboard__title">Departments</h1>
        <button className="dashboard__logout-btn" onClick={handleLogout}>
          Log out
        </button>
      </div>

      {isLoading && <p className="dashboard__status">Loading departments...</p>}
      {error && (
        <p className="dashboard__status dashboard__status--error">{error}</p>
      )}

      {!isLoading && !error && rootDepartments.length === 0 && (
        <p className="dashboard__status">No departments found.</p>
      )}

      <div className="dashboard__grid">
        {rootDepartments.map((dept) => (
          <DepartmentCard
            key={dept.id}
            department={dept}
            allDepartments={departments}
            categories={categories}
            onClick={() => handleCardClick(dept)}
            onChildClick={handleChildClick}
            onCategoryClick={handleCategoryClick}
          />
        ))}
      </div>

      {showAccessDenied && (
        <AccessDeniedModal onClose={() => setShowAccessDenied(false)} />
      )}
    </main>
  );
}

// ── Access Denied Modal ────────────────────────────────────────

function AccessDeniedModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="access-denied-overlay" onClick={onClose}>
      <div className="access-denied-modal" onClick={(e) => e.stopPropagation()}>
        <div className="access-denied-modal__icon" aria-hidden="true">
          🔒
        </div>
        <h2 className="access-denied-modal__title">Access Restricted</h2>
        <p className="access-denied-modal__message">
          You don&apos;t have permission to access the Admin area.
          <br />
          Contact an administrator if you need access.
        </p>
        <button className="access-denied-modal__btn" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  );
}

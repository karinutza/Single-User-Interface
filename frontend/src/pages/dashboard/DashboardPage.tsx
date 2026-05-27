import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import DepartmentCard from "../../features/departments/components/DepartmentCard";
import type { Department } from "../../features/departments/types";
import { getDepartments } from "../../features/departments/api";
import { getCategories } from "../../features/categories/api";
import type { Category } from "../../features/categories/types";
import { getMyFavorites } from "../../features/favorites/api";
import type { FavoriteEntry } from "../../features/favorites/types";
import { useAuth } from "../../features/auth/hooks";
import { isAdmin } from "../../lib/utils";
import "./DashboardPage.css";

const LOGO_COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8",
  "#F7DC6F", "#BB8FCE", "#85C1E2", "#F8B88B", "#A8D5BA",
];

function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 3);
}

function getLogoColor(name: string) {
  const hash = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return LOGO_COLORS[hash % LOGO_COLORS.length];
}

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
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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

    getMyFavorites()
      .then(setFavorites)
      .catch(() => {});
  }, []);

  const rootDepartments = departments
    .filter((d) => d.parentId == null)
    .sort((a, b) => {
      if (a.name.toLowerCase() === "general") return -1;
      if (b.name.toLowerCase() === "general") return 1;
      return 0;
    });

  const visibleDepartments = rootDepartments.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleCardClick = (dept: Department) => {
    if (dept.name.toLowerCase() === "admin") {
      if (admin) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        navigate({ to: "/admin", search: {} as any });
      } else {
        setShowAccessDenied(true);
      }
      return;
    }
    navigate({
      to: "/department/$id",
      params: { id: String(dept.id) },
      search: { category: undefined },
    });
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
      navigate({ to: "/admin", search: { tab } as any });
      return;
    }
    navigate({
      to: "/department/$id",
      params: { id: String(child.id) },
      search: { category: undefined },
    });
  };

  const handleCategoryClick = (
    deptId: number,
    categoryId: number,
    _categoryName: string,
  ) => {
    navigate({
      to: "/department/$id",
      params: { id: String(deptId) },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      search: { category: categoryId } as any,
    });
  };

  return (
    <main className="dashboard">
      <div className="dashboard__header">
        <h1 className="dashboard__title">Departments</h1>
        <div className="dashboard__header-right">
          <div className="dashboard__search-wrap">
            <span className="dashboard__search-icon">🔍</span>
            <input
              className="dashboard__search-input"
              type="search"
              placeholder="Search departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            className={`dashboard__fav-btn${favorites.length > 0 ? " dashboard__fav-btn--has" : ""}`}
            onClick={() => setShowFavorites(true)}
            title="Favorites"
          >
            ★
            {favorites.length > 0 && (
              <span className="dashboard__fav-count">{favorites.length}</span>
            )}
          </button>
          {admin && (
            <button
              className="dashboard__admin-btn"
              onClick={() => navigate({ to: "/admin", search: {} as any })}
            >
              Admin
            </button>
          )}
          <button className="dashboard__logout-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>

      {isLoading && <p className="dashboard__status">Loading departments...</p>}
      {error && (
        <p className="dashboard__status dashboard__status--error">{error}</p>
      )}

      <div className="dashboard__grid">
        {visibleDepartments.map((dept) => (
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
      {showFavorites && (
        <FavoritesModal favorites={favorites} onClose={() => setShowFavorites(false)} />
      )}
    </main>
  );
}

// ── Favorites Modal ────────────────────────────────────────────

function FavoritesModal({
  favorites,
  onClose,
}: {
  favorites: FavoriteEntry[];
  onClose: () => void;
}) {
  return (
    <div className="fav-modal-overlay" onClick={onClose}>
      <div className="fav-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fav-modal__header">
          <h2 className="fav-modal__title">★ Favorites</h2>
          <button className="fav-modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="fav-modal__body">
          {favorites.length === 0 ? (
            <p className="fav-modal__empty">
              No favorites yet. Star an app on any department page to add it here.
            </p>
          ) : (
            <div className="fav-modal__grid">
              {favorites.map((fav) => (
                <a
                  key={fav.id}
                  href={fav.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fav-modal__card"
                  title={fav.name}
                >
                  <div
                    className="fav-modal__logo"
                    style={fav.logoUrl ? undefined : { backgroundColor: getLogoColor(fav.name) }}
                  >
                    {fav.logoUrl
                      ? <img src={fav.logoUrl} alt={fav.name} />
                      : <span>{getInitials(fav.name)}</span>}
                  </div>
                  <span className="fav-modal__name">{fav.name}</span>
                  {fav.departmentName && (
                    <span className="fav-modal__dept">{fav.departmentName}</span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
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

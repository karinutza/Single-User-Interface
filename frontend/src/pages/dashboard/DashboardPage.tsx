import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import DepartmentCard from "../../features/departments/components/DepartmentCard";
import type { Department } from "../../features/departments/types";
import { getDepartments } from "../../features/departments/api";
import { getCategories } from "../../features/categories/api";
import type { Category } from "../../features/categories/types";
import { getMyFavorites } from "../../features/favorites/api";
import type { FavoriteEntry } from "../../features/favorites/types";
import { getAllEntries } from "../../features/entries/api";
import type { Entry } from "../../features/entries/types";
import { useAuth } from "../../features/auth/hooks";
import { isAdmin } from "../../lib/utils";
import "./DashboardPage.css";

const LOGO_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#FFA07A",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E2",
  "#F8B88B",
  "#A8D5BA",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);
}

function getLogoColor(name: string) {
  const hash = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return LOGO_COLORS[hash % LOGO_COLORS.length];
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  if (hour >= 18 && hour < 22) return "Good evening";
  return "Good night";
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
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [navigating, setNavigating] = useState(false);

  const navigateTo = (fn: () => void) => {
    setNavigating(true);
    setTimeout(fn, 320);
  };

  useEffect(() => {
    Promise.all([getDepartments(), getCategories(), getAllEntries()])
      .then(([depts, cats, ents]) => {
        setDepartments(depts);
        setCategories(cats.filter((c) => c.isActive));
        setEntries(ents.filter((e) => e.isActive));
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

  const searchResults = searchQuery.trim()
    ? entries.filter((e) =>
        e.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : [];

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
        <div className="dashboard__header-left">
          <h1 className="dashboard__title">Departments</h1>
          <p className="dashboard__subtitle">
            {user?.firstName
              ? `${getGreeting()}, ${user.firstName}`
              : getGreeting()}
          </p>
        </div>
        <div className="dashboard__header-right">
          <div className="dashboard__search-wrap">
            <span className="dashboard__search-icon">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="6"
                  cy="6"
                  r="4.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M9.5 9.5L12.5 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <input
              className="dashboard__search-input"
              type="search"
              placeholder="Search apps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            className={`dashboard__fav-btn${favorites.length > 0 ? " dashboard__fav-btn--has" : ""}`}
            onClick={() => setShowFavorites(true)}
            title="Favorites"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 2L9.8 6.2L14.5 6.6L11.1 9.6L12.1 14.2L8 11.7L3.9 14.2L4.9 9.6L1.5 6.6L6.2 6.2L8 2Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
                fill={favorites.length > 0 ? "currentColor" : "none"}
              />
            </svg>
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

      {isLoading && <p className="dashboard__status">Loading...</p>}
      {error && (
        <p className="dashboard__status dashboard__status--error">{error}</p>
      )}

      {!isLoading && !error && rootDepartments.length === 0 && (
        <p className="dashboard__status">No departments found.</p>
      )}

      {searchQuery.trim() ? (
        <div className="dashboard__search-results">
          {searchResults.length === 0 ? (
            <p className="dashboard__search-empty">No apps found for &ldquo;{searchQuery}&rdquo;</p>
          ) : (
            searchResults.map((entry) => {
              const dept = departments.find((d) => d.id === entry.departmentId);
              return (
                <a
                  key={entry.id}
                  href={entry.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dashboard__search-item"
                >
                  <div
                    className="dashboard__search-item-logo"
                    style={entry.logoUrl ? undefined : { backgroundColor: getLogoColor(entry.name) }}
                  >
                    {entry.logoUrl
                      ? <img src={entry.logoUrl} alt={entry.name} />
                      : <span>{getInitials(entry.name)}</span>}
                  </div>
                  <div className="dashboard__search-item-info">
                    <span className="dashboard__search-item-name">{entry.name}</span>
                    {dept && <span className="dashboard__search-item-dept">{dept.name}</span>}
                  </div>
                </a>
              );
            })
          )}
        </div>
      ) : (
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
      )}

      {showAccessDenied && (
        <AccessDeniedModal onClose={() => setShowAccessDenied(false)} />
      )}
      {showFavorites && (
        <FavoritesModal
          favorites={favorites}
          onClose={() => setShowFavorites(false)}
        />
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
          <h2 className="fav-modal__title">
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 2L9.8 6.2L14.5 6.6L11.1 9.6L12.1 14.2L8 11.7L3.9 14.2L4.9 9.6L1.5 6.6L6.2 6.2L8 2Z"
                stroke="#d97706"
                strokeWidth="1.4"
                strokeLinejoin="round"
                fill="#d97706"
              />
            </svg>
            Favorites
          </h2>
          <button className="fav-modal__close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="fav-modal__body">
          {favorites.length === 0 ? (
            <p className="fav-modal__empty">
              No favorites yet. Star an app on any department page to add it
              here.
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
                    style={
                      fav.logoUrl
                        ? undefined
                        : { backgroundColor: getLogoColor(fav.name) }
                    }
                  >
                    {fav.logoUrl ? (
                      <img src={fav.logoUrl} alt={fav.name} />
                    ) : (
                      <span>{getInitials(fav.name)}</span>
                    )}
                  </div>
                  <span className="fav-modal__name">{fav.name}</span>
                  {fav.departmentName && (
                    <span className="fav-modal__dept">
                      {fav.departmentName}
                    </span>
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
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="5"
              y="11"
              width="14"
              height="10"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M8 11V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V11"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="12" cy="16" r="1.25" fill="currentColor" />
          </svg>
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

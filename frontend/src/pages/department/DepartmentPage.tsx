import {
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  useCallback,
} from "react";
import { useParams, useNavigate, useSearch } from "@tanstack/react-router";
import { getDepartments, getDepartment } from "../../features/departments/api";
import { getCategories } from "../../features/categories/api";
import { getEntriesByDepartment, entryLogoSrc } from "../../features/entries/api";
import {
  getMyFavorites,
  addFavorite,
  removeFavorite,
} from "../../features/favorites/api";
import { trackEntryOpen } from "../../features/entryUsageLogs/api";
import { useAuth } from "../../features/auth/hooks";
import type { Department } from "../../features/departments/types";
import type { Category } from "../../features/categories/types";
import type { Entry } from "../../features/entries/types";
import "./DepartmentPage.css";

const COLORS = [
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

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);
}

function getColorForEntry(name: string): string {
  const hash = name
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return COLORS[hash % COLORS.length];
}

function EntryLogo({ entry }: { entry: Entry }) {
  const logoSrc = entryLogoSrc(entry);
  if (logoSrc) {
    return <img src={logoSrc} alt={entry.name} />;
  }

  const initials = getInitials(entry.name);
  const bgColor = getColorForEntry(entry.name);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: bgColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "32px",
        fontWeight: "bold",
        color: "#fff",
      }}
    >
      {initials}
    </div>
  );
}

export default function DepartmentPage() {
  const { isAuthenticated } = useAuth();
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
  const [slideKey, setSlideKey] = useState(0);
  const [slideDir, setSlideDir] = useState<"left" | "right">("right");
  const prevCategoryRef = useRef<number | null>(selectedCategoryId ?? null);
  const segmentRef = useRef<HTMLDivElement>(null);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      getDepartment(deptId),
      getDepartments(),
      getCategories(),
      getEntriesByDepartment(deptId),
    ])
      .then(([d, all, cats, ents]) => {
        setDept(d);
        setAllDepts(all);
        setCategories(cats.filter((c) => c.isActive));
        setEntries(ents.filter((e) => e.isActive));
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      )
      .finally(() => setIsLoading(false));

    if (isAuthenticated) {
      getMyFavorites()
        .then((favs) => setFavoriteIds(new Set(favs.map((f) => Number(f.id)))))
        .catch(() => {});
    }
  }, [deptId]);

  const toggleFavorite = useCallback(
    async (entryId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const wasFavorited = favoriteIds.has(entryId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFavorited) next.delete(entryId);
        else next.add(entryId);
        return next;
      });
      try {
        if (wasFavorited) await removeFavorite(entryId);
        else await addFavorite(entryId);
      } catch {
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (wasFavorited) next.add(entryId);
          else next.delete(entryId);
          return next;
        });
      }
    },
    [favoriteIds],
  );

  const handleEntryOpen = useCallback((entryId: number) => {
    void trackEntryOpen(entryId).catch(() => {});
  }, []);

  // Sync activeCategoryId when URL param changes
  useEffect(() => {
    setActiveCategoryId(selectedCategoryId ?? null);
  }, [selectedCategoryId]);

  // Measure active button position for sliding pill
  useLayoutEffect(() => {
    if (!segmentRef.current) return;
    const activeBtn = segmentRef.current.querySelector(
      ".dept-page__segment-btn--active",
    ) as HTMLElement | null;
    if (!activeBtn) {
      setPillStyle(null);
      return;
    }
    const containerRect = segmentRef.current.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    setPillStyle({
      left: btnRect.left - containerRect.left,
      width: btnRect.width,
    });
  }, [activeCategoryId, categories]);

  const children = allDepts.filter((d) => d.parentId === deptId && d.isActive);

  const handleCategorySelect = (categoryId: number | null) => {
    const prev = prevCategoryRef.current;
    setSlideDir(
      categoryId === null || (prev !== null && categoryId < prev)
        ? "left"
        : "right",
    );
    setSlideKey((k) => k + 1);
    prevCategoryRef.current = categoryId;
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

  const activeIndex =
    activeCategoryId != null
      ? categories.findIndex((c) => c.id === activeCategoryId)
      : -1;
  const activeDesc =
    activeIndex >= 0 ? categories[activeIndex]?.description : undefined;
  const descAlign: "left" | "center" | "right" =
    activeIndex <= 0
      ? "left"
      : activeIndex >= categories.length - 1
        ? "right"
        : "center";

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
          <div className="dept-page__segment-wrap">
            <div className="dept-page__segment" ref={segmentRef}>
              {pillStyle && (
                <span
                  className="dept-page__segment-pill"
                  style={{ left: pillStyle.left, width: pillStyle.width }}
                />
              )}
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
            {activeDesc && (
              <p
                key={slideKey}
                className={`dept-page__cat-desc dept-page__cat-desc--slide-${slideDir}`}
                style={{ textAlign: descAlign }}
              >
                {activeDesc}
              </p>
            )}
          </div>
        </section>
      )}

      <section className="dept-page__section">
        {entries.length > 0 ? (
          <div
            key={slideKey}
            className={`dept-page__entries-grid dept-page__entries-grid--slide-${slideDir}`}
          >
            {entries
              .filter(
                (e) => !activeCategoryId || e.categoryId === activeCategoryId,
              )
              .map((entry) => (
                <a
                  key={entry.id}
                  href={entry.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dept-page__entry-card"
                  onClick={() => handleEntryOpen(Number(entry.id))}
                >
                  <div className="dept-page__entry-logo">
                    <EntryLogo entry={entry} />
                  </div>
                  <div className="dept-page__entry-content">
                    <div className="dept-page__entry-name-row">
                      <h3 className="dept-page__entry-name">{entry.name}</h3>
                      {isAuthenticated && (
                        <button
                          className={`dept-page__entry-fav${favoriteIds.has(Number(entry.id)) ? " dept-page__entry-fav--active" : ""}`}
                          onClick={(e) => toggleFavorite(Number(entry.id), e)}
                          title={
                            favoriteIds.has(Number(entry.id))
                              ? "Remove from favorites"
                              : "Add to favorites"
                          }
                          aria-pressed={favoriteIds.has(Number(entry.id))}
                        >
                          {favoriteIds.has(Number(entry.id)) ? "★" : "☆"}
                        </button>
                      )}
                    </div>
                    {entry.description && (
                      <p className="dept-page__entry-desc">
                        {entry.description}
                      </p>
                    )}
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
      </section>
    </div>
  );
}

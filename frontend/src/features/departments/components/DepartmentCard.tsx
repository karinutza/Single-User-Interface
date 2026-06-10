import type { Department } from "../types";
import type { Category } from "../../categories/types";
import { departmentImageSrc } from "../api";
import "./DepartmentCard.css";

interface ExpansionRow {
  label: string;
  hint?: string;
  onClick: (e: React.MouseEvent) => void;
}

interface DepartmentCardProps {
  department: Department;
  /** Full flat list — used to compute immediate children client-side */
  allDepartments: Department[];
  /** Active categories — shown for leaf departments (no children) */
  categories: Category[];
  /** Optional extra rows appended after main rows (e.g. admin-specific links) */
  extraRows?: { label: string; hint?: string; onClick: () => void }[];
  onClick: () => void;
  onChildClick: (child: Department) => void;
  onCategoryClick: (
    deptId: number,
    categoryId: number,
    categoryName: string,
  ) => void;
}

export default function DepartmentCard({
  department,
  allDepartments,
  categories,
  extraRows,
  onClick,
  onChildClick,
  onCategoryClick,
}: DepartmentCardProps) {
  const children = allDepartments.filter((d) => d.parentId === department.id);
  const isParent = children.length > 0;

  const rows: ExpansionRow[] = isParent
    ? [
        ...children.map((child) => ({
          label: child.name,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onChildClick(child);
          },
        })),
        ...(extraRows ?? []).map((r) => ({
          label: r.label,
          hint: r.hint,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            r.onClick();
          },
        })),
      ]
    : [
        ...categories.map((cat) => ({
          label: cat.name,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onCategoryClick(department.id, cat.id, cat.name);
          },
        })),
        ...(extraRows ?? []).map((r) => ({
          label: r.label,
          hint: r.hint,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            r.onClick();
          },
        })),
      ];

  return (
    <div
      className="dept-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      {departmentImageSrc(department) ? (
        <img src={departmentImageSrc(department)} alt="" className="dept-card__image" />
      ) : (
        <div className="dept-card__image-placeholder" />
      )}
      <div className="dept-card__header">
        <div className="dept-card__text">
          <span className="dept-card__name">{department.name}</span>
          {department.description && (
            <span className="dept-card__desc">{department.description}</span>
          )}
        </div>
        <span className="dept-card__chevron" aria-hidden="true">
          ›
        </span>
      </div>

      {/* Slide-down expansion */}
      <div className="dept-card__expansion">
        <div className="dept-card__expansion-inner">
          <div className="dept-card__divider" />
          {rows.map((row, i) => (
            <button
              key={i}
              className="dept-card__row"
              onClick={row.onClick}
              tabIndex={-1}
            >
              <span className="dept-card__row-label">{row.label}</span>
              {row.hint && (
                <span className="dept-card__row-hint">{row.hint}</span>
              )}
              <span className="dept-card__row-arrow" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

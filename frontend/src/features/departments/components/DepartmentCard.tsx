import type { DepartmentWithEntries } from "../types";
import "./DepartmentCard.css";

interface DepartmentCardProps {
  department: DepartmentWithEntries;
  onClick: () => void;
  isEditMode?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function DepartmentCard({
  department,
  onClick,
  isEditMode = false,
  onEdit,
  onDelete,
}: DepartmentCardProps) {
  const handleCardClick = () => {
    if (!isEditMode) onClick();
  };

  return (
    <div
      className={`dept-card ${isEditMode ? "dept-card--editing" : ""}`}
      onClick={handleCardClick}
      role={isEditMode ? undefined : "button"}
      tabIndex={isEditMode ? undefined : 0}
      onKeyDown={(e) => !isEditMode && e.key === "Enter" && onClick()}
    >
      {department.image && (
        <img 
          src={department.image} 
          alt={department.name} 
          className="dept-card__image"
        />
      )}

      <div className="dept-card__header">
        <span className="dept-card__name">{department.name}</span>
        {department.icon && (
          <span className="dept-card__icon" aria-hidden="true">
            {department.icon}
          </span>
        )}
      </div>

      <ul className="dept-card__entries">
        {department.entries.map((entry) => (
          <li key={entry.id} title={entry.name}>
            {entry.name}
          </li>
        ))}
      </ul>

      {isEditMode && (
        <div
          className="dept-card__edit-controls"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="dept-card__edit-btn"
            onClick={onEdit}
            aria-label="Edit department"
          >
            ✎ Edit
          </button>
          <button
            className="dept-card__delete-btn"
            onClick={onDelete}
            aria-label="Delete department"
          >
            ✕ Delete
          </button>
        </div>
      )}
    </div>
  );
}
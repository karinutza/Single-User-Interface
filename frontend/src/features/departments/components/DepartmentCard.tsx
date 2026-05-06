import type { DepartmentWithEntries } from "../types";
import "./DepartmentCard.css";

interface DepartmentCardProps {
  department: DepartmentWithEntries;
  onClick: () => void;
}

export default function DepartmentCard({
  department,
  onClick,
}: DepartmentCardProps) {
  return (
    <div
      className="dept-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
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
          <li key={entry.id}>{entry.name}</li>
        ))}
      </ul>
    </div>
  );
}

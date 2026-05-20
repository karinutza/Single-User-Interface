import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import DepartmentCard from "../features/departments/components/DepartmentCard";
import { MOCK_DEPARTMENTS } from "../features/departments/types";
import type { DepartmentWithEntries } from "../features/departments/types";
import { mockGeneralApps, type GeneralApp } from "../data/mockGeneralApps";
import { isAdmin } from "../lib/utils";
import "./DashboardPage.css";

// TODO: Replace with real current-user hook once auth is wired up
const MOCK_CURRENT_USER = {
  id: "1",
  firstName: "John",
  lastName: "Doe",
  email: "admin@example.com",
  role: "admin" as const,
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const currentUser = MOCK_CURRENT_USER;

  const [isEditMode, setIsEditMode] = useState(false);
  const [departments, setDepartments] =
    useState<DepartmentWithEntries[]>(MOCK_DEPARTMENTS);
  const [editingDept, setEditingDept] = useState<DepartmentWithEntries | null>(
    null,
  );

  const admin = isAdmin(currentUser);

  const handleSaveDept = (updated: DepartmentWithEntries) => {
    setDepartments((prev) =>
      prev.map((d) => (d.id === updated.id ? updated : d)),
    );
    setEditingDept(null);
    // TODO: persist to backend
  };

  const handleAddDept = () => {
    const newDept: DepartmentWithEntries = {
      id: Date.now(),
      name: "New Department",
      icon: "📁",
      entries: [],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDepartments((prev) => [...prev, newDept]);
    setEditingDept(newDept);
  };

  const handleDeleteDept = (id: number) => {
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    // TODO: persist to backend
  };

  const handleDepartmentClick = (dept: DepartmentWithEntries) => {
    const deptRoutesMap: Record<number, string> = {
      1: "/finance",
      2: "/hr",
      3: "/materials",
      4: "/quality",
      5: "/engineering",
      6: "/ci",
      7: "/production",
      8: "/it",
    };

    const route = deptRoutesMap[dept.id];
    if (route) {
      navigate({ to: route });
    } else {
      console.warn(`No route configured for department: ${dept.name}`);
    }
  };

  const handleGeneralClick = () => {
    navigate({ to: "/general" });
  };

  return (
    <main className="dashboard">
      <div className="dashboard__header">
        <h1 className="dashboard__title">Departments</h1>

        {admin && (
          <button
            className={`dashboard__edit-toggle ${isEditMode ? "dashboard__edit-toggle--active" : ""}`}
            onClick={() => {
              setIsEditMode((v) => !v);
              setEditingDept(null);
            }}
          >
            {isEditMode ? (
              <>
                <span className="dashboard__edit-toggle-icon">✓</span>
                Done
              </>
            ) : (
              <>
                <span className="dashboard__edit-toggle-icon">✎</span>
                Edit
              </>
            )}
          </button>
        )}
      </div>

      <div className="dashboard__grid">
        {/* General Card - Always first */}
        <GeneralDepartmentCard
          apps={mockGeneralApps}
          isEditMode={isEditMode}
          onClick={handleGeneralClick}
        />

        {/* Department Cards */}
        {departments.map((dept) => (
          <DepartmentCard
            key={dept.id}
            department={dept}
            isEditMode={isEditMode}
            onEdit={() => setEditingDept(dept)}
            onDelete={() => handleDeleteDept(dept.id)}
            onClick={() => handleDepartmentClick(dept)}
          />
        ))}

        {/* Add Department card — only visible in edit mode */}
        {isEditMode && (
          <button className="dept-card dept-card--add" onClick={handleAddDept}>
            <span className="dept-card__add-icon">+</span>
            <span className="dept-card__add-label">Add Department</span>
          </button>
        )}
      </div>

      {/* Edit modal */}
      {editingDept && (
        <EditDeptModal
          department={editingDept}
          onSave={handleSaveDept}
          onClose={() => setEditingDept(null)}
        />
      )}
    </main>
  );
}

// ── General Department Card ──────────────────────────────────

interface GeneralDepartmentCardProps {
  apps: GeneralApp[];
  isEditMode?: boolean;
  onClick: () => void;
}

function GeneralDepartmentCard({ apps, isEditMode = false, onClick }: GeneralDepartmentCardProps) {
  const handleCardClick = () => {
    if (!isEditMode) {
      onClick();
    }
  };

  return (
    <div
      className="dept-card"
      onClick={handleCardClick}
      role={isEditMode ? undefined : "button"}
      tabIndex={isEditMode ? undefined : 0}
      onKeyDown={(e) => !isEditMode && e.key === "Enter" && onClick()}
      style={{ cursor: isEditMode ? "default" : "pointer" }}
    >
      <img
        src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop"
        alt="General"
        className="dept-card__image"
      />

      <div className="dept-card__header">
        <span className="dept-card__name">General</span>
        <span className="dept-card__icon" aria-hidden="true">
          ⭐
        </span>
      </div>

      <ul className="dept-card__entries">
        {apps.slice(0, 4).map((app) => (
          <li
            key={app.id}
            title={app.name}
          >
            {app.name}
          </li>
        ))}
      </ul>

      {apps.length > 4 && (
        <div style={{ fontSize: "0.85em", color: "#666", padding: "8px 12px" }}>
          +{apps.length - 4} more
        </div>
      )}
    </div>
  );
}

// ── Edit Modal ───────────────────────────────────────────────

interface EditDeptModalProps {
  department: DepartmentWithEntries;
  onSave: (updated: DepartmentWithEntries) => void;
  onClose: () => void;
}

function EditDeptModal({ department, onSave, onClose }: EditDeptModalProps) {
  const [name, setName] = useState(department.name);
  const [icon, setIcon] = useState(department.icon ?? "");
  const [entries, setEntries] = useState(department.entries.map((e) => e.name));

  const handleEntryChange = (index: number, value: string) => {
    setEntries((prev) => prev.map((e, i) => (i === index ? value : e)));
  };

  const handleAddEntry = () => setEntries((prev) => [...prev, ""]);

  const handleRemoveEntry = (index: number) =>
    setEntries((prev) => prev.filter((_, i) => i !== index));

  const handleSave = () => {
    onSave({
      ...department,
      name: name.trim() || "Untitled",
      icon: icon.trim() || undefined,
      entries: entries
        .filter((e) => e.trim())
        .map((e, i) => ({
          id: department.entries[i]?.id ?? Date.now() + i,
          name: e,
        })),
    });
  };

  return (
    <div className="edit-modal-overlay" onClick={onClose}>
      <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="edit-modal__header">
          <h2 className="edit-modal__title">Edit Department</h2>
          <button
            className="edit-modal__close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="edit-modal__body">
          <div className="edit-modal__row">
            <div className="edit-modal__field edit-modal__field--grow">
              <label className="edit-modal__label">Name</label>
              <input
                className="edit-modal__input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Department name"
              />
            </div>
            <div className="edit-modal__field edit-modal__field--icon">
              <label className="edit-modal__label">Icon</label>
              <input
                className="edit-modal__input edit-modal__input--icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="📁"
                maxLength={2}
              />
            </div>
          </div>

          <div className="edit-modal__field">
            <label className="edit-modal__label">Entries</label>
            <ul className="edit-modal__entries">
              {entries.map((entry, i) => (
                <li key={i} className="edit-modal__entry-row">
                  <input
                    className="edit-modal__input"
                    value={entry}
                    onChange={(e) => handleEntryChange(i, e.target.value)}
                    placeholder="Entry name"
                  />
                  <button
                    className="edit-modal__entry-remove"
                    onClick={() => handleRemoveEntry(i)}
                    aria-label="Remove entry"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button className="edit-modal__add-entry" onClick={handleAddEntry}>
              + Add entry
            </button>
          </div>
        </div>

        <div className="edit-modal__footer">
          <button
            className="edit-modal__btn edit-modal__btn--cancel"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="edit-modal__btn edit-modal__btn--save"
            onClick={handleSave}
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

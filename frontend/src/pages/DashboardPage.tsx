import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import DepartmentCard from "../features/departments/components/DepartmentCard";
import type { DepartmentWithEntries } from "../features/departments/types";
import { getDepartments } from "../features/departments/api";
import { useAuth } from "../features/auth/hooks";
import { isAdmin } from "../lib/utils";
import "./DashboardPage.css";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isEditMode, setIsEditMode] = useState(false);
  const [departments, setDepartments] = useState<DepartmentWithEntries[]>([]);
  const [editingDept, setEditingDept] = useState<DepartmentWithEntries | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAccessDenied, setShowAccessDenied] = useState(false);

  useEffect(() => {
    getDepartments()
      .then((data) =>
        setDepartments(
          data.map((d) => ({ ...d, icon: undefined, entries: [] })),
        ),
      )
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Failed to load departments",
        ),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const admin = isAdmin(user);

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
    if (dept.name.toLowerCase() === "admin") {
      if (admin) {
        navigate({ to: "/admin" });
      } else {
        setShowAccessDenied(true);
      }
      return;
    }
    navigate({ to: "/department/$id", params: { id: String(dept.id) } });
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

      {isLoading && <p>Loading departments...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="dashboard__grid">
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

      {/* Access Denied modal */}
      {showAccessDenied && (
        <AccessDeniedModal onClose={() => setShowAccessDenied(false)} />
      )}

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

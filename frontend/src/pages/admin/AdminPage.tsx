import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSearch, useNavigate } from "@tanstack/react-router";
import "./AdminPage.css";
import { getAuditLogs } from "../../features/auditLogs/api";
import type { AuditLog } from "../../features/auditLogs/types";
import type { Department } from "../../features/departments/types";
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  uploadDepartmentLogo,
  deleteDepartmentLogo,
  departmentImageSrc,
} from "../../features/departments/api";
import type { User } from "../../features/users/types";
import {
  getUsers,
  createUser,
  updateUser,
  changeUserPassword,
  deleteUser,
} from "../../features/users/api";
import type { Category } from "../../features/categories/types";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../features/categories/api";
import type { Entry } from "../../features/entries/types";
import {
  getAllEntries,
  createEntry,
  updateEntry,
  deleteEntry,
  uploadEntryLogo,
  deleteEntryLogo,
  entryLogoSrc,
} from "../../features/entries/api";
import { getMostUsedApps } from "../../features/entryUsageLogs/api";
import type { MostUsedApp } from "../../features/entryUsageLogs/types";

type Tab = "departments" | "users" | "categories" | "entries" | "mostUsedApps" | "auditLogs";

const TAB_ORDER: Tab[] = ["departments", "users", "categories", "entries", "mostUsedApps", "auditLogs"];

type SortOption = 'recent' | 'oldest' | 'entityType';

const ENTITY_TYPE_FILTERS = [
  { id: 'all', label: 'All Types' },
  { id: 'Auth', label: 'Auth' },
  { id: 'User', label: 'Users' },
  { id: 'Department', label: 'Departments' },
  { id: 'Category', label: 'Categories' },
  { id: 'Entry', label: 'Entries' },
];

const ENTITY_TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  Auth: { bg: '#dcfce7', text: '#14532d' },
  User: { bg: '#fecaca', text: '#7f1d1d' },
  Department: { bg: '#dbeafe', text: '#0c4a6e' },
  Category: { bg: '#fef3c7', text: '#78350f' },
  Entry: { bg: '#e0e7ff', text: '#312e81' },
};

function getEntityTypeColor(entityType: string) {
  return ENTITY_TYPE_COLORS[entityType] ?? { bg: '#f3f4f6', text: '#374151' };
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatAbsoluteDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getUserLabel(log: AuditLog): string {
  if (log.userFirstName || log.userLastName) {
    return [log.userFirstName, log.userLastName].filter(Boolean).join(' ');
  }
  return log.userEmail ?? 'System';
}

interface DeptFormData {
  name: string;
  description: string;
  parentId: number | null;
  isActive: boolean;
  imageUrl: string;
}

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "admin" | "user";
  phoneNumber: string;
  jobTitle: string;
  isActive: boolean;
}

interface CategoryFormData {
  name: string;
  description: string;
  isActive: boolean;
}

interface EntryFormData {
  name: string;
  description: string;
  logoUrl: string;
  targetUrl: string;
  departmentId: string;
  categoryId: string;
  isActive: boolean;
}

const EMPTY_DEPT_FORM: DeptFormData = {
  name: "",
  description: "",
  parentId: null,
  isActive: true,
  imageUrl: "",
};
const EMPTY_CATEGORY_FORM: CategoryFormData = {
  name: "",
  description: "",
  isActive: true,
};
const EMPTY_USER_FORM: UserFormData = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "user",
  phoneNumber: "",
  jobTitle: "",
  isActive: true,
};

const EMPTY_ENTRY_FORM: EntryFormData = {
  name: "",
  description: "",
  logoUrl: "",
  targetUrl: "",
  departmentId: "",
  categoryId: "",
  isActive: true,
};

export default function AdminPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/_authenticated/admin" });
  const initialTab = (
    ["departments", "users", "categories", "entries", "mostUsedApps", "auditLogs"] as const
  ).includes(search.tab as Tab)
    ? (search.tab as Tab)
    : "departments";
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [tabSlideDir, setTabSlideDir] = useState<"left" | "right">("right");
  const [tabSlideKey, setTabSlideKey] = useState(0);

  const switchTab = (tab: Tab) => {
    setTabSlideDir(
      TAB_ORDER.indexOf(tab) > TAB_ORDER.indexOf(activeTab) ? "right" : "left",
    );
    setTabSlideKey((k) => k + 1);
    setActiveTab(tab);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    navigate({ to: "/admin", search: { tab } as any, replace: true });
  };

  // ── Department state ─────────────────────────────────────────
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [formData, setFormData] = useState<DeptFormData>(EMPTY_DEPT_FORM);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  // A newly chosen logo file (uploaded after the dept is saved), and a flag to
  // remove the current uploaded logo on save.
  const [deptLogoFile, setDeptLogoFile] = useState<File | null>(null);
  const [removeDeptLogo, setRemoveDeptLogo] = useState(false);

  // ── Category state ───────────────────────────────────────────
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryFormData, setCategoryFormData] =
    useState<CategoryFormData>(EMPTY_CATEGORY_FORM);
  const [categoryError, setCategoryError] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [deleteCategoryId, setDeleteCategoryId] = useState<number | null>(null);

  // ── User state ───────────────────────────────────────────────
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userFormData, setUserFormData] =
    useState<UserFormData>(EMPTY_USER_FORM);
  const [userError, setUserError] = useState("");
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  // ── Entry state ──────────────────────────────────────────────
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoadingEntries, setIsLoadingEntries] = useState(true);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [entryFormData, setEntryFormData] =
    useState<EntryFormData>(EMPTY_ENTRY_FORM);
  const [entryError, setEntryError] = useState("");
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  // A newly chosen logo file (uploaded after the entry is saved), and a flag to
  // remove the current uploaded logo on save.
  const [entryLogoFile, setEntryLogoFile] = useState<File | null>(null);
  const [removeEntryLogo, setRemoveEntryLogo] = useState(false);
  const [deleteEntryId, setDeleteEntryId] = useState<number | null>(null);
  const [mostUsedApps, setMostUsedApps] = useState<MostUsedApp[]>([]);
  const [isLoadingMostUsedApps, setIsLoadingMostUsedApps] = useState(false);
  const [mostUsedAppsError, setMostUsedAppsError] = useState("");

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLogsTotal, setAuditLogsTotal] = useState(0);
  const [isLoadingAuditLogs, setIsLoadingAuditLogs] = useState(false);
  const [auditLogsError, setAuditLogsError] = useState('');
  const [auditLogsSortBy, setAuditLogsSortBy] = useState<SortOption>('recent');
  const [auditLogsFilterEntityType, setAuditLogsFilterEntityType] = useState('all');

  useEffect(() => {
    getDepartments()
      .then(setDepartments)
      .catch(() => setError("Failed to load departments"))
      .finally(() => setIsLoading(false));

    getUsers()
      .then(setUsers)
      .catch(() => setUserError("Failed to load users"))
      .finally(() => setIsLoadingUsers(false));

    getCategories()
      .then(setCategories)
      .catch(() => setCategoryError("Failed to load categories"))
      .finally(() => setIsLoadingCategories(false));

    getAllEntries()
      .then(setEntries)
      .catch(() => setEntryError("Failed to load entries"))
      .finally(() => setIsLoadingEntries(false));
  }, []);

  useEffect(() => {
    if (activeTab !== "mostUsedApps") return;

    setIsLoadingMostUsedApps(true);
    setMostUsedAppsError("");
    getMostUsedApps(50)
      .then(setMostUsedApps)
      .catch(() => setMostUsedAppsError("Failed to load most used apps"))
      .finally(() => setIsLoadingMostUsedApps(false));
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'auditLogs') return;
    setIsLoadingAuditLogs(true);
    setAuditLogsError('');
    getAuditLogs({
      entityType: auditLogsFilterEntityType !== 'all' ? auditLogsFilterEntityType : undefined,
      limit: 200,
    })
      .then(({ data, total: t }) => {
        setAuditLogs(data);
        setAuditLogsTotal(t);
      })
      .catch(() => setAuditLogsError('Failed to load audit logs'))
      .finally(() => setIsLoadingAuditLogs(false));
  }, [activeTab, auditLogsFilterEntityType]);

  // ── Department handlers ──────────────────────────────────────
  const handleAddClick = () => {
    setEditingDept(null);
    setFormData(EMPTY_DEPT_FORM);
    setDeptLogoFile(null);
    setRemoveDeptLogo(false);
    setError("");
    setShowModal(true);
  };

  const handleEditClick = (dept: Department) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      description: dept.description ?? "",
      parentId: dept.parentId ?? null,
      isActive: dept.isActive,
      imageUrl: dept.imageUrl ?? "",
    });
    setDeptLogoFile(null);
    setRemoveDeptLogo(false);
    setError("");
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    try {
      setIsSaving(true);
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        parentDepartmentId: formData.parentId,
        isActive: formData.isActive,
        imageUrl: formData.imageUrl.trim() || undefined,
      };
      let saved: Department;
      if (editingDept) {
        saved = await updateDepartment(editingDept.id, payload);
      } else {
        saved = await createDepartment(payload);
      }
      // The logo upload/removal needs the dept id, so it runs after the save.
      if (deptLogoFile) {
        saved = await uploadDepartmentLogo(saved.id, deptLogoFile);
      } else if (removeDeptLogo && saved.hasImage) {
        saved = await deleteDepartmentLogo(saved.id);
      }
      setDepartments((prev) =>
        editingDept
          ? prev.map((d) => (d.id === saved.id ? saved : d))
          : [...prev, saved],
      );
      setShowModal(false);
      setEditingDept(null);
      setDeptLogoFile(null);
      setRemoveDeptLogo(false);
      setError("");
    } catch {
      setError("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDept(null);
    setDeptLogoFile(null);
    setRemoveDeptLogo(false);
    setError("");
  };

  const handleDeleteConfirm = async () => {
    if (deleteId === null) return;
    try {
      await deleteDepartment(deleteId);
      setDepartments((prev) => prev.filter((d) => d.id !== deleteId));
    } catch {
      setError("Failed to delete department");
    } finally {
      setDeleteId(null);
    }
  };

  // ── User handlers ────────────────────────────────────────────
  const handleAddUserClick = () => {
    setEditingUser(null);
    setUserFormData(EMPTY_USER_FORM);
    setUserError("");
    setShowUserModal(true);
  };

  const handleEditUserClick = (user: User) => {
    setEditingUser(user);
    setUserFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: "",
      role: user.role,
      phoneNumber: user.phoneNumber ?? "",
      jobTitle: user.jobTitle ?? "",
      isActive: user.isActive ?? true,
    });
    setUserError("");
    setShowUserModal(true);
  };

  const handleSaveUser = async () => {
    if (!userFormData.firstName.trim() || !userFormData.email.trim()) {
      setUserError("First name and email are required");
      return;
    }
    if (!editingUser && !userFormData.password.trim()) {
      setUserError("Password is required for new users");
      return;
    }
    if (
      editingUser &&
      userFormData.password.trim() &&
      userFormData.password.length < 8
    ) {
      setUserError("Password must be at least 8 characters");
      return;
    }
    try {
      setIsSavingUser(true);
      if (editingUser) {
        const updated = await updateUser(editingUser.id, {
          firstName: userFormData.firstName.trim(),
          lastName: userFormData.lastName.trim() || undefined,
          email: userFormData.email.trim(),
          role: userFormData.role,
          phoneNumber: userFormData.phoneNumber.trim() || undefined,
          jobTitle: userFormData.jobTitle.trim() || undefined,
          isActive: userFormData.isActive,
        });
        if (userFormData.password.trim()) {
          await changeUserPassword(editingUser.id, userFormData.password);
        }
        setUsers((prev) =>
          prev.map((u) => (u.id === updated.id ? updated : u)),
        );
      } else {
        const created = await createUser({
          firstName: userFormData.firstName.trim(),
          lastName: userFormData.lastName.trim() || undefined,
          email: userFormData.email.trim(),
          password: userFormData.password,
          role: userFormData.role,
          phoneNumber: userFormData.phoneNumber.trim() || undefined,
          jobTitle: userFormData.jobTitle.trim() || undefined,
        });
        setUsers((prev) => [...prev, created]);
      }
      setShowUserModal(false);
      setEditingUser(null);
      setUserError("");
    } catch {
      setUserError("Failed to save user");
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleCloseUserModal = () => {
    setShowUserModal(false);
    setEditingUser(null);
    setUserError("");
  };

  const handleDeleteUserConfirm = async () => {
    if (deleteUserId === null) return;
    try {
      await deleteUser(deleteUserId);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === deleteUserId ? { ...u, isActive: false } : u,
        ),
      );
    } catch {
      setUserError("Failed to deactivate user");
    } finally {
      setDeleteUserId(null);
    }
  };

  // ── Category handlers ────────────────────────────────────────
  const handleAddCategoryClick = () => {
    setEditingCategory(null);
    setCategoryFormData(EMPTY_CATEGORY_FORM);
    setCategoryError("");
    setShowCategoryModal(true);
  };

  const handleEditCategoryClick = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryFormData({
      name: cat.name,
      description: cat.description ?? "",
      isActive: cat.isActive,
    });
    setCategoryError("");
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async () => {
    if (!categoryFormData.name.trim()) {
      setCategoryError("Name is required");
      return;
    }
    try {
      setIsSavingCategory(true);
      const payload = {
        name: categoryFormData.name.trim(),
        description: categoryFormData.description.trim() || undefined,
        isActive: categoryFormData.isActive,
      };
      if (editingCategory) {
        const updated = await updateCategory(editingCategory.id, payload);
        setCategories((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c)),
        );
      } else {
        const created = await createCategory(payload);
        setCategories((prev) => [...prev, created]);
      }
      setShowCategoryModal(false);
      setEditingCategory(null);
      setCategoryError("");
    } catch {
      setCategoryError("Failed to save changes");
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleCloseCategoryModal = () => {
    setShowCategoryModal(false);
    setEditingCategory(null);
    setCategoryError("");
  };

  const handleDeleteCategoryConfirm = async () => {
    if (deleteCategoryId === null) return;
    try {
      await deleteCategory(deleteCategoryId);
      setCategories((prev) => prev.filter((c) => c.id !== deleteCategoryId));
    } catch {
      setCategoryError("Failed to delete category");
    } finally {
      setDeleteCategoryId(null);
    }
  };

  // ── Entry handlers ───────────────────────────────────────────
  const handleAddEntryClick = () => {
    setEditingEntry(null);
    setEntryFormData(EMPTY_ENTRY_FORM);
    setEntryLogoFile(null);
    setRemoveEntryLogo(false);
    setEntryError("");
    setShowEntryModal(true);
  };

  const handleEditEntryClick = (entry: Entry) => {
    setEditingEntry(entry);
    setEntryFormData({
      name: entry.name,
      description: entry.description ?? "",
      logoUrl: entry.logoUrl ?? "",
      targetUrl: entry.targetUrl,
      departmentId: String(entry.departmentId),
      categoryId: entry.categoryId ? String(entry.categoryId) : "",
      isActive: entry.isActive,
    });
    setEntryLogoFile(null);
    setRemoveEntryLogo(false);
    setEntryError("");
    setShowEntryModal(true);
  };

  const handleSaveEntry = async () => {
    if (!entryFormData.name.trim()) {
      setEntryError("Name is required");
      return;
    }
    if (!entryFormData.targetUrl.trim()) {
      setEntryError("Target URL is required");
      return;
    }
    if (!entryFormData.departmentId) {
      setEntryError("Department is required");
      return;
    }
    try {
      setIsSavingEntry(true);
      const payload = {
        name: entryFormData.name.trim(),
        targetUrl: entryFormData.targetUrl.trim(),
        departmentId: Number(entryFormData.departmentId),
        description: entryFormData.description.trim() || undefined,
        logoUrl: entryFormData.logoUrl.trim() || undefined,
        categoryId: entryFormData.categoryId
          ? Number(entryFormData.categoryId)
          : null,
        isActive: entryFormData.isActive,
      };
      // Save the entry first; logo upload/removal needs the entry id.
      let saved = editingEntry
        ? await updateEntry(editingEntry.id, payload)
        : await createEntry(payload);

      if (entryLogoFile) {
        saved = await uploadEntryLogo(saved.id, entryLogoFile);
      } else if (removeEntryLogo && saved.hasLogo) {
        saved = await deleteEntryLogo(saved.id);
      }

      setEntries((prev) =>
        editingEntry
          ? prev.map((e) => (e.id === saved.id ? saved : e))
          : [...prev, saved],
      );
      setShowEntryModal(false);
      setEditingEntry(null);
      setEntryLogoFile(null);
      setRemoveEntryLogo(false);
      setEntryError("");
    } catch {
      setEntryError("Failed to save entry");
    } finally {
      setIsSavingEntry(false);
    }
  };

  const handleCloseEntryModal = () => {
    setShowEntryModal(false);
    setEditingEntry(null);
    setEntryError("");
  };

  const handleDeleteEntryConfirm = async () => {
    if (deleteEntryId === null) return;
    try {
      await deleteEntry(deleteEntryId);
      setEntries((prev) => prev.filter((e) => e.id !== deleteEntryId));
    } catch {
      setEntryError("Failed to delete entry");
    } finally {
      setDeleteEntryId(null);
    }
  };

  const parentOptions = departments.filter((d) => d.id !== editingDept?.id);
  const activeDepts = departments.filter((d) => d.isActive).length;
  const activeUsers = users.filter((u) => u.isActive).length;
  const activeCategories = categories.filter((c) => c.isActive).length;
  const activeEntries = entries.filter((e) => e.isActive).length;
  const mostUsedTotalOpens = mostUsedApps.reduce((acc, app) => acc + app.openCount, 0);
  const sortedAuditLogs = [...auditLogs].sort((a, b) => {
    if (auditLogsSortBy === 'recent') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (auditLogsSortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return a.entityType.localeCompare(b.entityType);
  });

  return (
    <div className="adp-container">
      <div className="adp-background" />

      <div className="adp-wrapper">
        <div className="adp-content">
          {/* Top bar */}
          <div className="adp-topbar">
            <button
              className="adp-back-btn"
              onClick={() => navigate({ to: "/dashboard" })}
            >
              ← Dashboard
            </button>
          </div>

          {/* Tabs */}
          <div className="adp-tabs">
            <button
              className={`adp-tab ${activeTab === "departments" ? "adp-tab--active" : ""}`}
              onClick={() => switchTab("departments")}
            >
              Departments
            </button>
            <button
              className={`adp-tab ${activeTab === "users" ? "adp-tab--active" : ""}`}
              onClick={() => switchTab("users")}
            >
              Users
            </button>
            <button
              className={`adp-tab ${activeTab === "categories" ? "adp-tab--active" : ""}`}
              onClick={() => switchTab("categories")}
            >
              Categories
            </button>
            <button
              className={`adp-tab ${activeTab === "entries" ? "adp-tab--active" : ""}`}
              onClick={() => switchTab("entries")}
            >
              Apps &amp; Links
            </button>
            <button
              className={`adp-tab ${activeTab === "mostUsedApps" ? "adp-tab--active" : ""}`}
              onClick={() => switchTab("mostUsedApps")}
            >
              Most Used Apps
            </button>
            <button
              className={`adp-tab ${activeTab === "auditLogs" ? "adp-tab--active" : ""}`}
              onClick={() => switchTab("auditLogs")}
            >
              Audit Logs
            </button>
          </div>

          <div
            key={tabSlideKey}
            className={`adp-tab-panel adp-tab-panel--${tabSlideDir}`}
          >
            {/* ── Departments tab ─────────────────────────────────── */}
            {activeTab === "departments" && (
              <>
                <div className="adp-header">
                  <div className="adp-header-left">
                    <h1 className="adp-title">Department Management</h1>
                    <p className="adp-subtitle">
                      Create and manage departments
                    </p>
                  </div>
                  <div className="adp-header-right">
                    <div className="adp-header-stats">
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">
                          {departments.length}
                        </div>
                        <div className="adp-stat-label">Total</div>
                      </div>
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{activeDepts}</div>
                        <div className="adp-stat-label">Active</div>
                      </div>
                    </div>
                    <button className="adp-add-button" onClick={handleAddClick}>
                      + Add Department
                    </button>
                  </div>
                </div>

                {!isLoading && error && !showModal && (
                  <div className="adp-error-message">
                    <span className="adp-error-icon">&#9888;</span>
                    <span>{error}</span>
                  </div>
                )}

                {isLoading && (
                  <div className="adp-loading-container">
                    <div className="adp-spinner" />
                    <p>Loading departments...</p>
                  </div>
                )}

                {!isLoading && departments.length > 0 && (
                  <div className="adp-table-container">
                    <div className="adp-table-wrapper">
                      <table className="adp-table">
                        <thead>
                          <tr className="adp-table-header-row">
                            <th className="adp-table-cell adp-table-header">
                              Name
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Description
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Parent
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Status
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {departments.map((dept) => {
                            const parentName = dept.parentId
                              ? departments.find((d) => d.id === dept.parentId)
                                  ?.name
                              : null;
                            return (
                              <tr key={dept.id} className="adp-table-row">
                                <td className="adp-table-cell">{dept.name}</td>
                                <td className="adp-table-cell">
                                  {dept.description ? (
                                    <span className="adp-description-text">
                                      {dept.description}
                                    </span>
                                  ) : (
                                    <span className="adp-empty-cell">—</span>
                                  )}
                                </td>
                                <td className="adp-table-cell">
                                  {parentName ?? (
                                    <span className="adp-empty-cell">—</span>
                                  )}
                                </td>
                                <td className="adp-table-cell">
                                  <span
                                    className={`adp-badge ${dept.isActive ? "adp-badge--active" : "adp-badge--inactive"}`}
                                  >
                                    {dept.isActive ? "Active" : "Inactive"}
                                  </span>
                                </td>
                                <td className="adp-table-cell">
                                  {deleteId === dept.id ? (
                                    <div className="adp-confirm-actions">
                                      <span className="adp-confirm-label">
                                        Delete?
                                      </span>
                                      <button
                                        className="adp-confirm-yes"
                                        onClick={handleDeleteConfirm}
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        className="adp-confirm-no"
                                        onClick={() => setDeleteId(null)}
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="adp-actions">
                                      <button
                                        className="adp-edit-button"
                                        onClick={() => handleEditClick(dept)}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        className="adp-delete-button"
                                        onClick={() => setDeleteId(dept.id)}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {!isLoading && departments.length === 0 && !error && (
                  <div className="adp-empty-state">
                    <div className="adp-empty-icon">&#127970;</div>
                    <h3 className="adp-empty-title">No departments yet</h3>
                    <p className="adp-empty-text">
                      Click "Add Department" to create the first one.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* ── Categories tab ──────────────────────────────────── */}
            {activeTab === "categories" && (
              <>
                <div className="adp-header">
                  <div className="adp-header-left">
                    <h1 className="adp-title">Category Management</h1>
                    <p className="adp-subtitle">Create and manage categories</p>
                  </div>
                  <div className="adp-header-right">
                    <div className="adp-header-stats">
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">
                          {categories.length}
                        </div>
                        <div className="adp-stat-label">Total</div>
                      </div>
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">
                          {activeCategories}
                        </div>
                        <div className="adp-stat-label">Active</div>
                      </div>
                    </div>
                    <button
                      className="adp-add-button"
                      onClick={handleAddCategoryClick}
                    >
                      + Add Category
                    </button>
                  </div>
                </div>

                {!isLoadingCategories &&
                  categoryError &&
                  !showCategoryModal && (
                    <div className="adp-error-message">
                      <span className="adp-error-icon">&#9888;</span>
                      <span>{categoryError}</span>
                    </div>
                  )}

                {isLoadingCategories && (
                  <div className="adp-loading-container">
                    <div className="adp-spinner" />
                    <p>Loading categories...</p>
                  </div>
                )}

                {!isLoadingCategories && categories.length > 0 && (
                  <div className="adp-table-container">
                    <div className="adp-table-wrapper">
                      <table className="adp-table">
                        <thead>
                          <tr className="adp-table-header-row">
                            <th className="adp-table-cell adp-table-header">
                              Name
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Description
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Status
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map((cat) => (
                            <tr key={cat.id} className="adp-table-row">
                              <td className="adp-table-cell">{cat.name}</td>
                              <td className="adp-table-cell">
                                {cat.description ? (
                                  <span className="adp-description-text">
                                    {cat.description}
                                  </span>
                                ) : (
                                  <span className="adp-empty-cell">—</span>
                                )}
                              </td>
                              <td className="adp-table-cell">
                                <span
                                  className={`adp-badge ${cat.isActive ? "adp-badge--active" : "adp-badge--inactive"}`}
                                >
                                  {cat.isActive ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className="adp-table-cell">
                                {deleteCategoryId === cat.id ? (
                                  <div className="adp-confirm-actions">
                                    <span className="adp-confirm-label">
                                      Delete?
                                    </span>
                                    <button
                                      className="adp-confirm-yes"
                                      onClick={handleDeleteCategoryConfirm}
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      className="adp-confirm-no"
                                      onClick={() => setDeleteCategoryId(null)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="adp-actions">
                                    <button
                                      className="adp-edit-button"
                                      onClick={() =>
                                        handleEditCategoryClick(cat)
                                      }
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="adp-delete-button"
                                      onClick={() =>
                                        setDeleteCategoryId(cat.id)
                                      }
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {!isLoadingCategories &&
                  categories.length === 0 &&
                  !categoryError && (
                    <div className="adp-empty-state">
                      <div className="adp-empty-icon">&#128194;</div>
                      <h3 className="adp-empty-title">No categories yet</h3>
                      <p className="adp-empty-text">
                        Click "Add Category" to create the first one.
                      </p>
                    </div>
                  )}
              </>
            )}

          {/* ── Entries tab ─────────────────────────────────────── */}
            {activeTab === "entries" && (
              <>
                <div className="adp-header">
                  <div className="adp-header-left">
                    <h1 className="adp-title">Apps &amp; Links</h1>
                    <p className="adp-subtitle">
                      Manage entries, apps, and links
                    </p>
                  </div>
                  <div className="adp-header-right">
                    <div className="adp-header-stats">
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{entries.length}</div>
                        <div className="adp-stat-label">Total</div>
                      </div>
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{activeEntries}</div>
                        <div className="adp-stat-label">Active</div>
                      </div>
                    </div>
                    <button
                      className="adp-add-button"
                      onClick={handleAddEntryClick}
                    >
                      + Add Entry
                    </button>
                  </div>
                </div>

                {!isLoadingEntries && entryError && !showEntryModal && (
                  <div className="adp-error-message">
                    <span className="adp-error-icon">&#9888;</span>
                    <span>{entryError}</span>
                  </div>
                )}

                {isLoadingEntries && (
                  <div className="adp-loading-container">
                    <div className="adp-spinner" />
                    <p>Loading entries...</p>
                  </div>
                )}

                {!isLoadingEntries && entries.length > 0 && (
                  <div className="adp-table-container">
                    <div className="adp-table-wrapper">
                      <table className="adp-table">
                        <thead>
                          <tr className="adp-table-header-row">
                            <th className="adp-table-cell adp-table-header">
                              Name
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Target URL
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Department
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Category
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Status
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {entries.map((entry) => (
                            <tr key={entry.id} className="adp-table-row">
                              <td className="adp-table-cell">{entry.name}</td>
                              <td className="adp-table-cell">
                                <span
                                  className="adp-description-text"
                                  title={entry.targetUrl}
                                >
                                  {entry.targetUrl.length > 40
                                    ? entry.targetUrl.slice(0, 40) + "…"
                                    : entry.targetUrl}
                                </span>
                              </td>
                              <td className="adp-table-cell">
                                {entry.departmentName ?? (
                                  <span className="adp-empty-cell">—</span>
                                )}
                              </td>
                              <td className="adp-table-cell">
                                {entry.categoryName ? (
                                  entry.categoryName
                                ) : (
                                  <span className="adp-empty-cell">—</span>
                                )}
                              </td>
                              <td className="adp-table-cell">
                                <span
                                  className={`adp-badge ${entry.isActive ? "adp-badge--active" : "adp-badge--inactive"}`}
                                >
                                  {entry.isActive ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className="adp-table-cell">
                                {deleteEntryId === entry.id ? (
                                  <div className="adp-confirm-actions">
                                    <span className="adp-confirm-label">
                                      Delete?
                                    </span>
                                    <button
                                      className="adp-confirm-yes"
                                      onClick={handleDeleteEntryConfirm}
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      className="adp-confirm-no"
                                      onClick={() => setDeleteEntryId(null)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="adp-actions">
                                    <button
                                      className="adp-edit-button"
                                      onClick={() => handleEditEntryClick(entry)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="adp-delete-button"
                                      onClick={() =>
                                        setDeleteEntryId(Number(entry.id))
                                      }
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {!isLoadingEntries && entries.length === 0 && !entryError && (
                  <div className="adp-empty-state">
                    <div className="adp-empty-icon">&#128279;</div>
                    <h3 className="adp-empty-title">No entries yet</h3>
                    <p className="adp-empty-text">
                      Click "Add Entry" to create the first one.
                    </p>
                  </div>
                )}
              </>
            )}

          {/* ── Most Used Apps tab ──────────────────────────────── */}
            {activeTab === "mostUsedApps" && (
              <>
                <div className="adp-header">
                  <div className="adp-header-left">
                    <h1 className="adp-title">Most Used Apps</h1>
                    <p className="adp-subtitle">
                      All-time ranking based on app open events
                    </p>
                  </div>
                  <div className="adp-header-right">
                    <div className="adp-header-stats">
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{mostUsedApps.length}</div>
                        <div className="adp-stat-label">Ranked Apps</div>
                      </div>
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{mostUsedTotalOpens}</div>
                        <div className="adp-stat-label">Total Opens</div>
                      </div>
                    </div>
                  </div>
                </div>

                {!isLoadingMostUsedApps && mostUsedAppsError && (
                  <div className="adp-error-message">
                    <span className="adp-error-icon">&#9888;</span>
                    <span>{mostUsedAppsError}</span>
                  </div>
                )}

                {isLoadingMostUsedApps && (
                  <div className="adp-loading-container">
                    <div className="adp-spinner" />
                    <p>Loading most used apps...</p>
                  </div>
                )}

                {!isLoadingMostUsedApps && !mostUsedAppsError && mostUsedApps.length > 0 && (
                  <div className="adp-table-container">
                    <div className="adp-table-wrapper">
                      <table className="adp-table">
                        <thead>
                          <tr className="adp-table-header-row">
                            <th className="adp-table-cell adp-table-header">Rank</th>
                            <th className="adp-table-cell adp-table-header">App</th>
                            <th className="adp-table-cell adp-table-header">Department</th>
                            <th className="adp-table-cell adp-table-header">Open Count</th>
                            <th className="adp-table-cell adp-table-header">Last Opened</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mostUsedApps.map((app, index) => (
                            <tr key={app.entryId} className="adp-table-row">
                              <td className="adp-table-cell">#{index + 1}</td>
                              <td className="adp-table-cell">{app.entryName}</td>
                              <td className="adp-table-cell">
                                {app.departmentName ?? <span className="adp-empty-cell">—</span>}
                              </td>
                              <td className="adp-table-cell">{app.openCount}</td>
                              <td className="adp-table-cell">
                                {new Date(app.lastOpenedAt).toLocaleString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {!isLoadingMostUsedApps && !mostUsedAppsError && mostUsedApps.length === 0 && (
                  <div className="adp-empty-state">
                    <div className="adp-empty-icon">&#128200;</div>
                    <h3 className="adp-empty-title">No usage data yet</h3>
                    <p className="adp-empty-text">
                      App opens will appear here after users start launching entries.
                    </p>
                  </div>
                )}
              </>
            )}

          {/* ── Audit Logs tab ──────────────────────────────────── */}
          {activeTab === 'auditLogs' && (
            <>
              <div className="adp-header">
                <div className="adp-header-left">
                  <h1 className="adp-title">Audit Logs</h1>
                  <p className="adp-subtitle">View all actions and modifications made in the system</p>
                </div>
                <div className="adp-header-right">
                  <div className="adp-header-stats">
                    <div className="adp-stat-card">
                      <div className="adp-stat-number">{auditLogsTotal}</div>
                      <div className="adp-stat-label">Total Activities</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hap-controls-container">
                <div className="hap-filter-group">
                  <label className="hap-filter-label">Sort by</label>
                  <select
                    value={auditLogsSortBy}
                    onChange={(e) => setAuditLogsSortBy(e.target.value as SortOption)}
                    className="hap-select"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="oldest">Oldest</option>
                    <option value="entityType">Entity Type</option>
                  </select>
                </div>
                <div className="hap-filter-group">
                  <label className="hap-filter-label">Filter by Entity Type</label>
                  <select
                    value={auditLogsFilterEntityType}
                    onChange={(e) => setAuditLogsFilterEntityType(e.target.value)}
                    className="hap-select"
                  >
                    {ENTITY_TYPE_FILTERS.map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {auditLogsError && (
                <div className="adp-error-message">
                  <span className="adp-error-icon">&#9888;</span>
                  <span>{auditLogsError}</span>
                </div>
              )}

              {isLoadingAuditLogs && (
                <div className="adp-loading-container">
                  <div className="adp-spinner" />
                  <p>Loading audit logs...</p>
                </div>
              )}

              {!isLoadingAuditLogs && !auditLogsError && sortedAuditLogs.length > 0 && (
                <div className="adp-table-container">
                  <div className="adp-table-wrapper">
                    <table className="adp-table">
                      <thead>
                        <tr className="adp-table-header-row">
                          <th className="adp-table-cell adp-table-header">User</th>
                          <th className="adp-table-cell adp-table-header">Action</th>
                          <th className="adp-table-cell adp-table-header">Entity</th>
                          <th className="adp-table-cell adp-table-header">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedAuditLogs.map((log) => {
                          const entityColor = getEntityTypeColor(log.entityType);
                          return (
                            <tr key={log.id} className="adp-table-row">
                              <td className="adp-table-cell">
                                <span className="hap-username">{getUserLabel(log)}</span>
                              </td>
                              <td className="adp-table-cell">
                                <span className="hap-action-badge">{log.action}</span>
                              </td>
                              <td className="adp-table-cell">
                                <span
                                  className="hap-tool-badge"
                                  style={{ backgroundColor: entityColor.bg, color: entityColor.text }}
                                >
                                  {log.entityType}{log.entityId !== null ? ` #${log.entityId}` : ''}
                                </span>
                              </td>
                              <td className="adp-table-cell">
                                <div className="hap-timestamp-column">
                                  <div className="hap-time-relative">{formatDate(log.createdAt)}</div>
                                  <div className="hap-time-absolute">{formatAbsoluteDate(log.createdAt)}</div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {!isLoadingAuditLogs && !auditLogsError && sortedAuditLogs.length === 0 && (
                <div className="adp-empty-state">
                  <div className="adp-empty-icon">&#128203;</div>
                  <h3 className="adp-empty-title">No activities found</h3>
                  <p className="adp-empty-text">
                    {auditLogsFilterEntityType !== 'all'
                      ? 'No activities found for the selected entity type.'
                      : 'No activity history available yet.'}
                  </p>
                </div>
              )}
            </>
          )}

            {/* ── Users tab ───────────────────────────────────────── */}
            {activeTab === "users" && (
              <>
                <div className="adp-header">
                  <div className="adp-header-left">
                    <h1 className="adp-title">User Management</h1>
                    <p className="adp-subtitle">
                      Create and manage user accounts
                    </p>
                  </div>
                  <div className="adp-header-right">
                    <div className="adp-header-stats">
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{users.length}</div>
                        <div className="adp-stat-label">Total</div>
                      </div>
                      <div className="adp-stat-card">
                        <div className="adp-stat-number">{activeUsers}</div>
                        <div className="adp-stat-label">Active</div>
                      </div>
                    </div>
                    <button
                      className="adp-add-button"
                      onClick={handleAddUserClick}
                    >
                      + Add User
                    </button>
                  </div>
                </div>

                {!isLoadingUsers && userError && !showUserModal && (
                  <div className="adp-error-message">
                    <span className="adp-error-icon">&#9888;</span>
                    <span>{userError}</span>
                  </div>
                )}

                {isLoadingUsers && (
                  <div className="adp-loading-container">
                    <div className="adp-spinner" />
                    <p>Loading users...</p>
                  </div>
                )}

                {!isLoadingUsers && users.length > 0 && (
                  <div className="adp-table-container">
                    <div className="adp-table-wrapper">
                      <table className="adp-table">
                        <thead>
                          <tr className="adp-table-header-row">
                            <th className="adp-table-cell adp-table-header">
                              Name
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Email
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Role
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Status
                            </th>
                            <th className="adp-table-cell adp-table-header">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((user) => (
                            <tr key={user.id} className="adp-table-row">
                              <td className="adp-table-cell">
                                {user.firstName} {user.lastName}
                              </td>
                              <td className="adp-table-cell">{user.email}</td>
                              <td className="adp-table-cell">
                                <span
                                  className={`adp-badge ${user.role === "admin" ? "adp-badge--admin" : "adp-badge--user"}`}
                                >
                                  {user.role}
                                </span>
                              </td>
                              <td className="adp-table-cell">
                                <span
                                  className={`adp-badge ${user.isActive ? "adp-badge--active" : "adp-badge--inactive"}`}
                                >
                                  {user.isActive ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className="adp-table-cell">
                                {deleteUserId === user.id ? (
                                  <div className="adp-confirm-actions">
                                    <span className="adp-confirm-label">
                                      Deactivate?
                                    </span>
                                    <button
                                      className="adp-confirm-yes"
                                      onClick={handleDeleteUserConfirm}
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      className="adp-confirm-no"
                                      onClick={() => setDeleteUserId(null)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="adp-actions">
                                    <button
                                      className="adp-edit-button"
                                      onClick={() => handleEditUserClick(user)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="adp-delete-button"
                                      onClick={() => setDeleteUserId(user.id)}
                                      disabled={!user.isActive}
                                      title={
                                        !user.isActive
                                          ? "Already inactive"
                                          : undefined
                                      }
                                    >
                                      Deactivate
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {!isLoadingUsers && users.length === 0 && !userError && (
                  <div className="adp-empty-state">
                    <div className="adp-empty-icon">&#128101;</div>
                    <h3 className="adp-empty-title">No users yet</h3>
                    <p className="adp-empty-text">
                      Click "Add User" to create the first one.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Department modal ───────────────────────────────────────── */}
      {showModal && createPortal(
        <div className="adp-modal-overlay" onClick={handleCloseModal}>
          <div className="adp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adp-modal-header">
              <h2 className="adp-modal-title">
                {editingDept ? "Edit Department" : "Add Department"}
              </h2>
              <button className="adp-close-button" onClick={handleCloseModal}>
                &#10005;
              </button>
            </div>

            {error && (
              <div
                className="adp-error-message"
                style={{ margin: "0 1.5rem", marginTop: "1rem" }}
              >
                <span className="adp-error-icon">&#9888;</span>
                <span>{error}</span>
              </div>
            )}

            <div className="adp-modal-content">
              <div className="adp-field-group">
                <label className="adp-label">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="adp-input"
                  placeholder="Department name"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="adp-input adp-textarea"
                  placeholder="Optional description"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Parent Department</label>
                <select
                  value={formData.parentId ?? ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      parentId: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="adp-select"
                >
                  <option value="">None (top-level)</option>
                  {parentOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className="adp-input"
                  placeholder="https://... (optional)"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Upload logo</label>
                {editingDept?.hasImage && !removeDeptLogo && !deptLogoFile && (
                  <div className="adp-logo-preview">
                    <img
                      src={departmentImageSrc(editingDept)}
                      alt={editingDept.name}
                    />
                    <button
                      type="button"
                      className="adp-btn-link"
                      onClick={() => setRemoveDeptLogo(true)}
                    >
                      Remove
                    </button>
                  </div>
                )}
                {removeDeptLogo && !deptLogoFile && (
                  <p className="adp-hint">
                    Logo will be removed on save.{" "}
                    <button
                      type="button"
                      className="adp-btn-link"
                      onClick={() => setRemoveDeptLogo(false)}
                    >
                      Undo
                    </button>
                  </p>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={(e) => {
                    setDeptLogoFile(e.target.files?.[0] ?? null);
                    setRemoveDeptLogo(false);
                  }}
                  className="adp-input"
                />
                {deptLogoFile && (
                  <p className="adp-hint">Selected: {deptLogoFile.name}</p>
                )}
                <p className="adp-hint">
                  PNG, JPEG, WebP, GIF or SVG, max 1&nbsp;MB. An uploaded logo
                  overrides the Image URL.
                </p>
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Status</label>
                <div className="adp-checkbox-group">
                  <input
                    id="adp-active-checkbox"
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className="adp-checkbox"
                  />
                  <label
                    htmlFor="adp-active-checkbox"
                    className="adp-checkbox-label"
                  >
                    Active
                  </label>
                </div>
              </div>
            </div>

            <div className="adp-modal-footer">
              <button className="adp-cancel-button" onClick={handleCloseModal}>
                Cancel
              </button>
              <button
                className="adp-save-button"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      , document.body)}

      {/* ── User modal ─────────────────────────────────────────────── */}
      {showUserModal && createPortal(
        <div className="adp-modal-overlay" onClick={handleCloseUserModal}>
          <div className="adp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adp-modal-header">
              <h2 className="adp-modal-title">
                {editingUser ? "Edit User" : "Add User"}
              </h2>
              <button
                className="adp-close-button"
                onClick={handleCloseUserModal}
              >
                &#10005;
              </button>
            </div>

            {userError && (
              <div
                className="adp-error-message"
                style={{ margin: "0 1.5rem", marginTop: "1rem" }}
              >
                <span className="adp-error-icon">&#9888;</span>
                <span>{userError}</span>
              </div>
            )}

            <div className="adp-modal-content">
              <div className="adp-field-group">
                <label className="adp-label">First Name *</label>
                <input
                  type="text"
                  value={userFormData.firstName}
                  onChange={(e) =>
                    setUserFormData({
                      ...userFormData,
                      firstName: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="First name"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Last Name</label>
                <input
                  type="text"
                  value={userFormData.lastName}
                  onChange={(e) =>
                    setUserFormData({
                      ...userFormData,
                      lastName: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="Last name"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Email *</label>
                <input
                  type="email"
                  value={userFormData.email}
                  onChange={(e) =>
                    setUserFormData({ ...userFormData, email: e.target.value })
                  }
                  className="adp-input"
                  placeholder="Email address"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">
                  {editingUser ? "New Password" : "Password *"}
                </label>
                <input
                  type="password"
                  value={userFormData.password}
                  onChange={(e) =>
                    setUserFormData({
                      ...userFormData,
                      password: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder={
                    editingUser
                      ? "Leave blank to keep current password"
                      : "Set a password"
                  }
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Role</label>
                <select
                  value={userFormData.role}
                  onChange={(e) =>
                    setUserFormData({
                      ...userFormData,
                      role: e.target.value as "admin" | "user",
                    })
                  }
                  className="adp-select"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Phone</label>
                <input
                  type="tel"
                  value={userFormData.phoneNumber}
                  onChange={(e) =>
                    setUserFormData({
                      ...userFormData,
                      phoneNumber: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="Phone number"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Job Title</label>
                <input
                  type="text"
                  value={userFormData.jobTitle}
                  onChange={(e) =>
                    setUserFormData({
                      ...userFormData,
                      jobTitle: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="Job title (optional)"
                />
              </div>

              {editingUser && (
                <div className="adp-field-group">
                  <label className="adp-label">Status</label>
                  <div className="adp-checkbox-group">
                    <input
                      id="adp-user-active-checkbox"
                      type="checkbox"
                      checked={userFormData.isActive}
                      onChange={(e) =>
                        setUserFormData({
                          ...userFormData,
                          isActive: e.target.checked,
                        })
                      }
                      className="adp-checkbox"
                    />
                    <label
                      htmlFor="adp-user-active-checkbox"
                      className="adp-checkbox-label"
                    >
                      Active
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="adp-modal-footer">
              <button
                className="adp-cancel-button"
                onClick={handleCloseUserModal}
              >
                Cancel
              </button>
              <button
                className="adp-save-button"
                onClick={handleSaveUser}
                disabled={isSavingUser}
              >
                {isSavingUser ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      , document.body)}
      {/* ── Entry modal ────────────────────────────────────────────── */}
      {showEntryModal && createPortal(
        <div className="adp-modal-overlay" onClick={handleCloseEntryModal}>
          <div className="adp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adp-modal-header">
              <h2 className="adp-modal-title">
                {editingEntry ? "Edit Entry" : "Add Entry"}
              </h2>
              <button
                className="adp-close-button"
                onClick={handleCloseEntryModal}
              >
                &#10005;
              </button>
            </div>

            {entryError && (
              <div
                className="adp-error-message"
                style={{ margin: "0 1.5rem", marginTop: "1rem" }}
              >
                <span className="adp-error-icon">&#9888;</span>
                <span>{entryError}</span>
              </div>
            )}

            <div className="adp-modal-content">
              <div className="adp-field-group">
                <label className="adp-label">Name *</label>
                <input
                  type="text"
                  value={entryFormData.name}
                  onChange={(e) =>
                    setEntryFormData({ ...entryFormData, name: e.target.value })
                  }
                  className="adp-input"
                  placeholder="Entry name"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Target URL *</label>
                <input
                  type="text"
                  value={entryFormData.targetUrl}
                  onChange={(e) =>
                    setEntryFormData({
                      ...entryFormData,
                      targetUrl: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="https://... or myapp:// for local apps"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Department *</label>
                <select
                  value={entryFormData.departmentId}
                  onChange={(e) =>
                    setEntryFormData({
                      ...entryFormData,
                      departmentId: e.target.value,
                    })
                  }
                  className="adp-select"
                >
                  <option value="">Select department</option>
                  {departments
                    .filter((d) => d.isActive)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Category</label>
                <select
                  value={entryFormData.categoryId}
                  onChange={(e) =>
                    setEntryFormData({
                      ...entryFormData,
                      categoryId: e.target.value,
                    })
                  }
                  className="adp-select"
                >
                  <option value="">None</option>
                  {categories
                    .filter((c) => c.isActive)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Description</label>
                <textarea
                  value={entryFormData.description}
                  onChange={(e) =>
                    setEntryFormData({
                      ...entryFormData,
                      description: e.target.value,
                    })
                  }
                  className="adp-input adp-textarea"
                  placeholder="Optional description"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Logo URL</label>
                <input
                  type="url"
                  value={entryFormData.logoUrl}
                  onChange={(e) =>
                    setEntryFormData({
                      ...entryFormData,
                      logoUrl: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="https://... (optional)"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Upload logo</label>
                {editingEntry?.hasLogo && !removeEntryLogo && !entryLogoFile && (
                  <div className="adp-logo-preview">
                    <img
                      src={entryLogoSrc(editingEntry)}
                      alt={editingEntry.name}
                    />
                    <button
                      type="button"
                      className="adp-btn-link"
                      onClick={() => setRemoveEntryLogo(true)}
                    >
                      Remove
                    </button>
                  </div>
                )}
                {removeEntryLogo && !entryLogoFile && (
                  <p className="adp-hint">
                    Logo will be removed on save.{" "}
                    <button
                      type="button"
                      className="adp-btn-link"
                      onClick={() => setRemoveEntryLogo(false)}
                    >
                      Undo
                    </button>
                  </p>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={(e) => {
                    setEntryLogoFile(e.target.files?.[0] ?? null);
                    setRemoveEntryLogo(false);
                  }}
                  className="adp-input"
                />
                {entryLogoFile && (
                  <p className="adp-hint">Selected: {entryLogoFile.name}</p>
                )}
                <p className="adp-hint">
                  PNG, JPEG, WebP, GIF or SVG, max 1&nbsp;MB. An uploaded logo
                  overrides the Logo URL.
                </p>
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Status</label>
                <div className="adp-checkbox-group">
                  <input
                    id="adp-entry-active-checkbox"
                    type="checkbox"
                    checked={entryFormData.isActive}
                    onChange={(e) =>
                      setEntryFormData({
                        ...entryFormData,
                        isActive: e.target.checked,
                      })
                    }
                    className="adp-checkbox"
                  />
                  <label
                    htmlFor="adp-entry-active-checkbox"
                    className="adp-checkbox-label"
                  >
                    Active
                  </label>
                </div>
              </div>
            </div>

            <div className="adp-modal-footer">
              <button
                className="adp-cancel-button"
                onClick={handleCloseEntryModal}
              >
                Cancel
              </button>
              <button
                className="adp-save-button"
                onClick={handleSaveEntry}
                disabled={isSavingEntry}
              >
                {isSavingEntry ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      , document.body)}

      {/* ── Category modal ─────────────────────────────────────────── */}
      {showCategoryModal && createPortal(
        <div className="adp-modal-overlay" onClick={handleCloseCategoryModal}>
          <div className="adp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adp-modal-header">
              <h2 className="adp-modal-title">
                {editingCategory ? "Edit Category" : "Add Category"}
              </h2>
              <button
                className="adp-close-button"
                onClick={handleCloseCategoryModal}
              >
                &#10005;
              </button>
            </div>

            {categoryError && (
              <div
                className="adp-error-message"
                style={{ margin: "0 1.5rem", marginTop: "1rem" }}
              >
                <span className="adp-error-icon">&#9888;</span>
                <span>{categoryError}</span>
              </div>
            )}

            <div className="adp-modal-content">
              <div className="adp-field-group">
                <label className="adp-label">Name *</label>
                <input
                  type="text"
                  value={categoryFormData.name}
                  onChange={(e) =>
                    setCategoryFormData({
                      ...categoryFormData,
                      name: e.target.value,
                    })
                  }
                  className="adp-input"
                  placeholder="Category name"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Description</label>
                <textarea
                  value={categoryFormData.description}
                  onChange={(e) =>
                    setCategoryFormData({
                      ...categoryFormData,
                      description: e.target.value,
                    })
                  }
                  className="adp-input adp-textarea"
                  placeholder="Optional description"
                />
              </div>

              <div className="adp-field-group">
                <label className="adp-label">Status</label>
                <div className="adp-checkbox-group">
                  <input
                    id="adp-category-active-checkbox"
                    type="checkbox"
                    checked={categoryFormData.isActive}
                    onChange={(e) =>
                      setCategoryFormData({
                        ...categoryFormData,
                        isActive: e.target.checked,
                      })
                    }
                    className="adp-checkbox"
                  />
                  <label
                    htmlFor="adp-category-active-checkbox"
                    className="adp-checkbox-label"
                  >
                    Active
                  </label>
                </div>
              </div>
            </div>

            <div className="adp-modal-footer">
              <button
                className="adp-cancel-button"
                onClick={handleCloseCategoryModal}
              >
                Cancel
              </button>
              <button
                className="adp-save-button"
                onClick={handleSaveCategory}
                disabled={isSavingCategory}
              >
                {isSavingCategory ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      , document.body)}
    </div>
  );
}

import { useState } from 'react';
import '../styles/DepartmentSectionCard.css';
import '../components/ConfirmationModal.css';
import type { DepartmentEntry } from '../data/mockDepartmentEntries';
import type { User } from '../features/users/types';
import { hasAccessToEntry } from '../data/mockPermissions';
import { isAdmin } from '../lib/utils';
import ConfirmationModal from './ConfirmationModal';

interface DepartmentSectionCardProps {
    title: string;
    icon?: string;
    children?: React.ReactNode;
    entries?: DepartmentEntry[];
    user?: User | null;
    userDepartmentId?: string;
    onEntryClick?: (targetUrl: string) => void;
    onAskPermission?: (entryId: string, entryName: string) => void;
    isEmpty?: boolean;
    emptyMessage?: string;
    isEditMode?: boolean;
}

interface EditState {
    isEditingCard: boolean;
    cardTitle: string;
    cardIcon: string;
    entries: DepartmentEntry[];
    newEntry: Partial<DepartmentEntry>;
}

export default function DepartmentSectionCard({
    title,
    icon,
    children,
    entries,
    user,
    userDepartmentId,
    onEntryClick,
    onAskPermission,
    isEmpty = false,
    emptyMessage = 'No items yet',
    isEditMode = false,
}: DepartmentSectionCardProps) {
    const userIsAdmin = isAdmin(user);
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        entryId: string;
        entryName: string;
    }>({ isOpen: false, entryId: '', entryName: '' });

    const [editState, setEditState] = useState<EditState>({
        isEditingCard: false,
        cardTitle: title,
        cardIcon: icon || '📦',
        entries: entries || [],
        newEntry: { name: '', description: '', targetUrl: '', logoUrl: '' },
    });

    const hasEntries = entries && entries.length > 0;

    const handleEntryClick = (entry: DepartmentEntry) => {
        const hasAccess = hasAccessToEntry(userDepartmentId, entry.departmentId);
        if (!hasAccess) {
            setConfirmModal({
                isOpen: true,
                entryId: entry.id,
                entryName: entry.name,
            });
            return;
        }

        if (onEntryClick) {
            onEntryClick(entry.targetUrl);
        } else {
            window.open(entry.targetUrl, '_blank');
        }
    };

    const startEditing = () => {
        setEditState((prev) => ({ ...prev, isEditingCard: true }));
    };

    const cancelEditing = () => {
        setEditState((prev) => ({
            ...prev,
            isEditingCard: false,
            cardTitle: title,
            cardIcon: icon || '📦',
            entries: entries || [],
            newEntry: { name: '', description: '', targetUrl: '', logoUrl: '' },
        }));
    };

    const saveChanges = () => {
        console.log('Saving section changes:', {
            title: editState.cardTitle,
            icon: editState.cardIcon,
            entries: editState.entries,
        });
        setEditState((prev) => ({ ...prev, isEditingCard: false }));
        // TODO: Save to backend
    };

    const updateEntry = (
        index: number,
        field: keyof DepartmentEntry,
        value: string
    ) => {
        setEditState((prev) => {
            const newEntries = [...prev.entries];
            newEntries[index] = { ...newEntries[index], [field]: value };
            return { ...prev, entries: newEntries };
        });
    };

    const removeEntry = (index: number) => {
        setEditState((prev) => ({
            ...prev,
            entries: prev.entries.filter((_, i) => i !== index),
        }));
    };

    const updateNewEntry = (field: string, value: string) => {
        setEditState((prev) => ({
            ...prev,
            newEntry: { ...prev.newEntry, [field]: value },
        }));
    };

    const addNewEntry = () => {
        if (editState.newEntry.name && editState.newEntry.targetUrl) {
            const entry: DepartmentEntry = {
                id: `new-${Date.now()}`,
                name: editState.newEntry.name || '',
                description: editState.newEntry.description || '',
                targetUrl: editState.newEntry.targetUrl || '',
                logoUrl: editState.newEntry.logoUrl,
                departmentId: 'dept-general',
                entryType: 'link',
            };
            setEditState((prev) => ({
                ...prev,
                entries: [...prev.entries, entry],
                newEntry: {
                    name: '',
                    description: '',
                    targetUrl: '',
                    logoUrl: '',
                },
            }));
        }
    };

    if (editState.isEditingCard) {
        return (
            <div className="section-card section-card--edit">
                <div className="section-card-header">
                    <div className="edit-form-group">
                        <label className="edit-label">Section Icon</label>
                        <input
                            type="text"
                            className="edit-input edit-icon-input"
                            maxLength={2}
                            value={editState.cardIcon}
                            onChange={(e) =>
                                setEditState((prev) => ({
                                    ...prev,
                                    cardIcon: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="edit-form-group">
                        <label className="edit-label">Section Title</label>
                        <input
                            type="text"
                            className="edit-input"
                            value={editState.cardTitle}
                            onChange={(e) =>
                                setEditState((prev) => ({
                                    ...prev,
                                    cardTitle: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>

                <div className="section-card-content section-card-content--edit">
                    <div className="edit-tools-section">
                        <h4 className="edit-section-title">Edit Tools</h4>
                        {editState.entries.map((entry, index) => (
                            <div key={entry.id} className="edit-tool-item">
                                <div className="edit-tool-fields">
                                    <input
                                        type="text"
                                        placeholder="Tool name"
                                        className="edit-input edit-tool-name"
                                        value={entry.name}
                                        onChange={(e) =>
                                            updateEntry(
                                                index,
                                                'name',
                                                e.target.value
                                            )
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Description"
                                        className="edit-input edit-tool-desc"
                                        value={entry.description || ''}
                                        onChange={(e) =>
                                            updateEntry(
                                                index,
                                                'description',
                                                e.target.value
                                            )
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Link/URL"
                                        className="edit-input edit-tool-link"
                                        value={entry.targetUrl}
                                        onChange={(e) =>
                                            updateEntry(
                                                index,
                                                'targetUrl',
                                                e.target.value
                                            )
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Logo URL"
                                        className="edit-input edit-tool-logo"
                                        value={entry.logoUrl || ''}
                                        onChange={(e) =>
                                            updateEntry(
                                                index,
                                                'logoUrl',
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>
                                <button
                                    className="edit-tool-remove-btn"
                                    onClick={() => removeEntry(index)}
                                    title="Remove tool"
                                >
                                    ✕ Remove
                                </button>
                            </div>
                        ))}

                        <div className="edit-add-tool-section">
                            <h5 className="edit-add-tool-title">Add New Tool</h5>
                            <div className="edit-tool-fields">
                                <input
                                    type="text"
                                    placeholder="Tool name"
                                    className="edit-input edit-tool-name"
                                    value={editState.newEntry.name || ''}
                                    onChange={(e) =>
                                        updateNewEntry('name', e.target.value)
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Description"
                                    className="edit-input edit-tool-desc"
                                    value={editState.newEntry.description || ''}
                                    onChange={(e) =>
                                        updateNewEntry(
                                            'description',
                                            e.target.value
                                        )
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Link/URL"
                                    className="edit-input edit-tool-link"
                                    value={editState.newEntry.targetUrl || ''}
                                    onChange={(e) =>
                                        updateNewEntry(
                                            'targetUrl',
                                            e.target.value
                                        )
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Logo URL"
                                    className="edit-input edit-tool-logo"
                                    value={editState.newEntry.logoUrl || ''}
                                    onChange={(e) =>
                                        updateNewEntry('logoUrl', e.target.value)
                                    }
                                />
                            </div>
                            <button
                                className="edit-add-tool-btn"
                                onClick={addNewEntry}
                            >
                                + Add Tool
                            </button>
                        </div>
                    </div>

                    <div className="edit-footer">
                        <button
                            className="edit-btn-cancel"
                            onClick={cancelEditing}
                        >
                            Cancel
                        </button>
                        <button
                            className="edit-btn-save"
                            onClick={saveChanges}
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="section-card">
            <div className="section-card-header">
                {editState.cardIcon && (
                    <span className="section-card-icon">
                        {editState.cardIcon}
                    </span>
                )}
                <h3 className="section-card-title">{editState.cardTitle}</h3>
                {isEditMode ? (
                    <button
                        className="section-card-edit-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            startEditing();
                        }}
                        title="Edit section"
                    >
                        ✎ Edit
                    </button>
                ) : hasEntries ? (
                    <span className="section-card-badge">
                        {editState.entries.length}
                    </span>
                ) : null}
            </div>

            <div className="section-card-content">
                {isEmpty || editState.entries.length === 0 ? (
                    <div className="section-card-empty">
                        <p>{emptyMessage}</p>
                    </div>
                ) : (
                    children || (
                        <div className="section-entries-grid">
                            {editState.entries.map((entry) => {
                                const hasAccess =
                                    userIsAdmin ||
                                    hasAccessToEntry(
                                        userDepartmentId,
                                        entry.departmentId
                                    );

                                return (
                                    <div
                                        key={entry.id}
                                        className={`section-entry-item ${
                                            hasAccess
                                                ? ''
                                                : 'section-entry-item--restricted'
                                        }`}
                                        onClick={() => handleEntryClick(entry)}
                                        role="button"
                                        tabIndex={hasAccess ? 0 : -1}
                                        onKeyDown={(e) => {
                                            if (
                                                (e.key === 'Enter' ||
                                                    e.key === ' ') &&
                                                hasAccess
                                            ) {
                                                handleEntryClick(entry);
                                            }
                                        }}
                                    >
                                        {entry.logoUrl && (
                                            <div className="section-entry-logo">
                                                <img
                                                    src={entry.logoUrl}
                                                    alt={entry.name}
                                                    title={entry.name}
                                                />
                                            </div>
                                        )}
                                        <div className="section-entry-info">
                                            <h4 className="section-entry-name">
                                                {entry.name}
                                            </h4>
                                            {entry.description && (
                                                <p className="section-entry-description">
                                                    {entry.description}
                                                </p>
                                            )}
                                        </div>
                                        {hasAccess ? (
                                            <div className="section-entry-arrow">
                                                →
                                            </div>
                                        ) : (
                                            <button
                                                className="ask-permission-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setConfirmModal({
                                                        isOpen: true,
                                                        entryId: entry.id,
                                                        entryName: entry.name,
                                                    });
                                                }}
                                            >
                                                Ask
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )
                )}
            </div>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                title="Request Access"
                message={`Are you sure you want to request access to ${confirmModal.entryName}?`}
                confirmText="Request"
                cancelText="Cancel"
                onConfirm={() => {
                    onAskPermission?.(
                        confirmModal.entryId,
                        confirmModal.entryName
                    );
                    setConfirmModal({ isOpen: false, entryId: '', entryName: '' });
                }}
                onCancel={() => {
                    setConfirmModal({ isOpen: false, entryId: '', entryName: '' });
                }}
            />
        </div>
    );
}

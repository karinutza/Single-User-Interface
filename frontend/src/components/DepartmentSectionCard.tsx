import { useState } from 'react';
import '../styles/DepartmentSectionCard.css';
import '../components/ConfirmationModal.css';
import type { DepartmentEntry } from '../data/mockDepartmentEntries';
import { hasAccessToEntry } from '../data/mockPermissions';
import ConfirmationModal from './ConfirmationModal';

interface DepartmentSectionCardProps {
    title: string;
    icon?: string;
    children?: React.ReactNode;
    entries?: DepartmentEntry[];
    userDepartmentId?: string;
    onEntryClick?: (targetUrl: string) => void;
    onAskPermission?: (entryId: string, entryName: string) => void;
    isEmpty?: boolean;
    emptyMessage?: string;
    isEditMode?: boolean;
    onEditSection?: () => void;
    onEditEntry?: (entryId: string) => void;
}

export default function DepartmentSectionCard({
    title,
    icon,
    children,
    entries,
    userDepartmentId,
    onEntryClick,
    onAskPermission,
    isEmpty = false,
    emptyMessage = 'No items yet',
    isEditMode = false,
    onEditSection,
    onEditEntry,
}: DepartmentSectionCardProps) {
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        entryId: string;
        entryName: string;
    }>({ isOpen: false, entryId: '', entryName: '' });

    const hasEntries = entries && entries.length > 0;

    const handleEntryClick = (entry: DepartmentEntry) => {
        const hasAccess = hasAccessToEntry(userDepartmentId, entry.departmentId);
        if (!hasAccess) {
            onAskPermission?.(entry.id, entry.name);
            return;
        }

        if (onEntryClick) {
            onEntryClick(entry.targetUrl);
        } else {
            window.open(entry.targetUrl, '_blank');
        }
    };

    return (
        <div className="section-card">
            <div className="section-card-header">
                {icon && <span className="section-card-icon">{icon}</span>}
                <h3 className="section-card-title">{title}</h3>
                {hasEntries && (
                    <span className="section-card-badge">{entries.length}</span>
                )}
                {isEditMode && onEditSection && (
                    <button
                        className="section-card-edit-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEditSection();
                        }}
                        title="Edit section"
                    >
                        ✎
                    </button>
                )}
            </div>

            <div className="section-card-content">
                {isEmpty || !hasEntries ? (
                    <div className="section-card-empty">
                        <p>{emptyMessage}</p>
                    </div>
                ) : (
                    children || (
                        <div className="section-entries-grid">
                            {entries.map((entry) => {
                                const hasAccess = hasAccessToEntry(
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
                                        {isEditMode && onEditEntry && (
                                            <button
                                                className="section-entry-edit-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onEditEntry(entry.id);
                                                }}
                                                title="Edit entry"
                                            >
                                                ✎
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

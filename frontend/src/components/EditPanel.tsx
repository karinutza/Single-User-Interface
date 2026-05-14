import { useState } from 'react';
import '../components/EditPanel.css';
import type { DepartmentEntry } from '../data/mockDepartmentEntries';
import type { User } from '../features/users/types';

interface Subdepartment {
    id: string;
    name: string;
    description?: string;
    imageUrl?: string;
}

interface EditPanelProps {
    isOpen: boolean;
    departmentSections: Array<{ key: string; title: string; icon: string }>;
    entries: Record<string, DepartmentEntry[]>;
    subdepartments: Subdepartment[];
    onClose: () => void;
    onSave: (data: EditPanelData) => void;
}

export interface EditPanelData {
    sections: Record<string, { title: string; description?: string }>;
    entries: Record<string, DepartmentEntry>;
    subdepartments: Subdepartment[];
}

export default function EditPanel({
    isOpen,
    departmentSections,
    entries,
    subdepartments,
    onClose,
    onSave,
}: EditPanelProps) {
    const [activeTab, setActiveTab] = useState<
        'sections' | 'tools' | 'subdepartments'
    >('sections');
    const [editedSections, setEditedSections] = useState(
        departmentSections.reduce(
            (acc, section) => {
                acc[section.key] = { title: section.title };
                return acc;
            },
            {} as Record<string, { title: string; description?: string }>
        )
    );
    const [editedEntries, setEditedEntries] = useState(entries);
    const [editedSubdepartments, setEditedSubdepartments] =
        useState(subdepartments);
    const [selectedItem, setSelectedItem] = useState<{
        type: 'section' | 'entry' | 'subdepartment';
        id: string;
        parentId?: string;
    } | null>(null);

    if (!isOpen) return null;

    const handleSave = () => {
        const flatEntries = Object.values(editedEntries).reduce(
            (acc, sectionEntries) => {
                sectionEntries.forEach((entry) => {
                    acc[entry.id] = entry;
                });
                return acc;
            },
            {} as Record<string, DepartmentEntry>
        );

        onSave({
            sections: editedSections,
            entries: flatEntries,
            subdepartments: editedSubdepartments,
        });
    };

    return (
        <div className="edit-panel-overlay" onClick={onClose}>
            <div
                className="edit-panel-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="edit-panel-header">
                    <h2>Edit Department Content</h2>
                    <button
                        className="edit-panel-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>

                <div className="edit-panel-tabs">
                    <button
                        className={`edit-panel-tab ${
                            activeTab === 'sections' ? 'active' : ''
                        }`}
                        onClick={() => setActiveTab('sections')}
                    >
                        Sections
                    </button>
                    <button
                        className={`edit-panel-tab ${
                            activeTab === 'tools' ? 'active' : ''
                        }`}
                        onClick={() => setActiveTab('tools')}
                    >
                        Tools
                    </button>
                    <button
                        className={`edit-panel-tab ${
                            activeTab === 'subdepartments' ? 'active' : ''
                        }`}
                        onClick={() => setActiveTab('subdepartments')}
                    >
                        Subdepartments
                    </button>
                </div>

                <div className="edit-panel-content">
                    {activeTab === 'sections' && (
                        <div className="edit-panel-list">
                            {departmentSections.map((section) => (
                                <div
                                    key={section.key}
                                    className={`edit-list-item ${
                                        selectedItem?.id === section.key
                                            ? 'selected'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        setSelectedItem({
                                            type: 'section',
                                            id: section.key,
                                        })
                                    }
                                >
                                    <span className="edit-list-icon">
                                        {section.icon}
                                    </span>
                                    <div className="edit-list-info">
                                        <h4>{section.title}</h4>
                                        <p>
                                            {
                                                (entries[
                                                    section.key as keyof typeof entries
                                                ] || []).length
                                            }{' '}
                                            tools
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'tools' && (
                        <div className="edit-panel-list">
                            {Object.entries(editedEntries).map(
                                ([sectionKey, sectionEntries]) => (
                                    <div key={sectionKey}>
                                        <h4 className="edit-section-group-title">
                                            {
                                                departmentSections.find(
                                                    (s) => s.key === sectionKey
                                                )?.title
                                            }
                                        </h4>
                                        {sectionEntries.map((entry) => (
                                            <div
                                                key={entry.id}
                                                className={`edit-list-item ${
                                                    selectedItem?.id ===
                                                    entry.id
                                                        ? 'selected'
                                                        : ''
                                                }`}
                                                onClick={() =>
                                                    setSelectedItem({
                                                        type: 'entry',
                                                        id: entry.id,
                                                        parentId: sectionKey,
                                                    })
                                                }
                                            >
                                                {entry.logoUrl && (
                                                    <img
                                                        src={entry.logoUrl}
                                                        alt={entry.name}
                                                        className="edit-list-thumbnail"
                                                    />
                                                )}
                                                <div className="edit-list-info">
                                                    <h4>{entry.name}</h4>
                                                    <p>
                                                        {entry.description?.substring(
                                                            0,
                                                            50
                                                        ) || 'No description'}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )
                            )}
                        </div>
                    )}

                    {activeTab === 'subdepartments' && (
                        <div className="edit-panel-list">
                            {editedSubdepartments.map((subdept) => (
                                <div
                                    key={subdept.id}
                                    className={`edit-list-item ${
                                        selectedItem?.id === subdept.id
                                            ? 'selected'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        setSelectedItem({
                                            type: 'subdepartment',
                                            id: subdept.id,
                                        })
                                    }
                                >
                                    {subdept.imageUrl && (
                                        <img
                                            src={subdept.imageUrl}
                                            alt={subdept.name}
                                            className="edit-list-thumbnail"
                                        />
                                    )}
                                    <div className="edit-list-info">
                                        <h4>{subdept.name}</h4>
                                        <p>
                                            {subdept.description?.substring(
                                                0,
                                                50
                                            ) || 'No description'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="edit-panel-footer">
                    <button
                        className="edit-panel-btn-cancel"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        className="edit-panel-btn-save"
                        onClick={handleSave}
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}

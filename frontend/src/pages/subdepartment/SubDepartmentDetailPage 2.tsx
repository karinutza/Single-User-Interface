import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import DepartmentSectionCard from '../../components/DepartmentSectionCard';
import { mockSubdepartments } from '../../data/mockSubdepartments';
import type { SubDepartment, SubDepartmentTool } from '../../data/mockSubdepartments';
import { MOCK_ADMIN_TEST_USER } from '../../data/mockTestUser';
import { useAuth } from '../../features/auth/hooks';
import { isAdmin } from '../../lib/utils';
import './SubDepartmentDetailPage.css';

interface EditState {
    isEditingDetails: boolean;
    title: string;
    description: string;
    imageUrl: string;
    tools: SubDepartmentTool[];
    newTool: Partial<SubDepartmentTool>;
}

export default function SubDepartmentDetailPage() {
    const { id } = useParams({ from: '/subdepartment/$id' });
    const navigate = useNavigate();
    const { user } = useAuth();
    const [subdepartment, setSubdepartment] = useState<SubDepartment | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editState, setEditState] = useState<EditState>({
        isEditingDetails: false,
        title: '',
        description: '',
        imageUrl: '',
        tools: [],
        newTool: { name: '', description: '', targetUrl: '', logoUrl: '' },
    });

    const effectiveUser = user ?? MOCK_ADMIN_TEST_USER;
    const userIsAdmin = isAdmin(effectiveUser);

    useEffect(() => {
        setIsLoading(true);
        setTimeout(() => {
            const found = mockSubdepartments.find((sd) => sd.id === id);
            setSubdepartment(found || null);
            if (found) {
                setEditState({
                    isEditingDetails: false,
                    title: found.name,
                    description: found.description || '',
                    imageUrl: found.imageUrl || '',
                    tools: found.tools ? [...found.tools] : [],
                    newTool: { name: '', description: '', targetUrl: '', logoUrl: '' },
                });
            }
            setIsLoading(false);
        }, 300);
    }, [id]);

    const handleBack = () => {
        navigate({ to: '/departement' });
    };

    const startEditingDetails = () => {
        setEditState((prev) => ({ ...prev, isEditingDetails: true }));
    };

    const cancelEditingDetails = () => {
        if (subdepartment) {
            setEditState((prev) => ({
                ...prev,
                isEditingDetails: false,
                title: subdepartment.name,
                description: subdepartment.description || '',
                imageUrl: subdepartment.imageUrl || '',
                tools: subdepartment.tools ? [...subdepartment.tools] : [],
                newTool: { name: '', description: '', targetUrl: '', logoUrl: '' },
            }));
        }
    };

    const saveDetailsChanges = () => {
        console.log('Saving subdepartment details:', {
            title: editState.title,
            description: editState.description,
            imageUrl: editState.imageUrl,
            tools: editState.tools,
        });
        setEditState((prev) => ({ ...prev, isEditingDetails: false }));
    };

    const updateTool = (index: number, field: keyof SubDepartmentTool, value: string) => {
        setEditState((prev) => {
            const newTools = [...prev.tools];
            newTools[index] = { ...newTools[index], [field]: value };
            return { ...prev, tools: newTools };
        });
    };

    const removeTool = (index: number) => {
        setEditState((prev) => ({
            ...prev,
            tools: prev.tools.filter((_, i) => i !== index),
        }));
    };

    const updateNewTool = (field: string, value: string) => {
        setEditState((prev) => ({
            ...prev,
            newTool: { ...prev.newTool, [field]: value },
        }));
    };

    const addNewTool = () => {
        if (editState.newTool.name && editState.newTool.targetUrl) {
            const tool: SubDepartmentTool = {
                id: `tool-${Date.now()}`,
                name: editState.newTool.name || '',
                description: editState.newTool.description || '',
                targetUrl: editState.newTool.targetUrl || '',
                logoUrl: editState.newTool.logoUrl,
            };
            setEditState((prev) => ({
                ...prev,
                tools: [...prev.tools, tool],
                newTool: { name: '', description: '', targetUrl: '', logoUrl: '' },
            }));
        }
    };

    if (isLoading) {
        return (
            <div className="subdept-detail-page">
                <div className="subdept-detail-loading">
                    <div className="spinner" />
                    <p>Loading subdepartment...</p>
                </div>
            </div>
        );
    }

    if (!subdepartment) {
        return (
            <div className="subdept-detail-page">
                <div className="subdept-detail-error">
                    <h2>Subdepartment not found</h2>
                    <button className="subdept-detail-back-btn" onClick={handleBack}>
                        ← Back to Department
                    </button>
                </div>
            </div>
        );
    }

    if (editState.isEditingDetails) {
        return (
            <div className="subdept-detail-page">
                <div className="subdept-detail-background" />

                <div className="subdept-detail-wrapper">
                    <div className="subdept-detail-header">
                        <button
                            className="subdept-detail-back-button"
                            onClick={handleBack}
                            title="Go back to department"
                        >
                            ←
                        </button>
                    </div>

                    <div className="subdept-detail-edit-form" onClick={(e) => e.stopPropagation()}>
                        <div className="edit-form-group">
                            <label className="edit-label">Subdepartment Name</label>
                            <input
                                type="text"
                                className="edit-input"
                                value={editState.title}
                                onChange={(e) =>
                                    setEditState((prev) => ({
                                        ...prev,
                                        title: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        <div className="edit-form-group">
                            <label className="edit-label">Description</label>
                            <textarea
                                className="edit-input edit-textarea"
                                value={editState.description}
                                onChange={(e) =>
                                    setEditState((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                                rows={3}
                            />
                        </div>

                        <div className="edit-form-group">
                            <label className="edit-label">Image URL</label>
                            <input
                                type="text"
                                className="edit-input"
                                value={editState.imageUrl}
                                onChange={(e) =>
                                    setEditState((prev) => ({
                                        ...prev,
                                        imageUrl: e.target.value,
                                    }))
                                }
                            />
                            {editState.imageUrl && (
                                <div className="edit-image-preview">
                                    <img
                                        src={editState.imageUrl}
                                        alt="Preview"
                                        className="edit-preview-img"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="edit-tools-section">
                            <h4 className="edit-section-title">Tools</h4>
                            {editState.tools.map((tool, index) => (
                                <div key={tool.id} className="edit-tool-item">
                                    <div className="edit-tool-fields">
                                        <input
                                            type="text"
                                            placeholder="Tool name"
                                            className="edit-input edit-tool-name"
                                            value={tool.name}
                                            onChange={(e) =>
                                                updateTool(index, 'name', e.target.value)
                                            }
                                        />
                                        <input
                                            type="text"
                                            placeholder="Description"
                                            className="edit-input edit-tool-desc"
                                            value={tool.description || ''}
                                            onChange={(e) =>
                                                updateTool(index, 'description', e.target.value)
                                            }
                                        />
                                        <input
                                            type="text"
                                            placeholder="Link/URL"
                                            className="edit-input edit-tool-link"
                                            value={tool.targetUrl}
                                            onChange={(e) =>
                                                updateTool(index, 'targetUrl', e.target.value)
                                            }
                                        />
                                        <input
                                            type="text"
                                            placeholder="Logo URL"
                                            className="edit-input edit-tool-logo"
                                            value={tool.logoUrl || ''}
                                            onChange={(e) =>
                                                updateTool(index, 'logoUrl', e.target.value)
                                            }
                                        />
                                    </div>
                                    <button
                                        className="edit-tool-remove-btn"
                                        onClick={() => removeTool(index)}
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
                                        value={editState.newTool.name || ''}
                                        onChange={(e) =>
                                            updateNewTool('name', e.target.value)
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Description"
                                        className="edit-input edit-tool-desc"
                                        value={editState.newTool.description || ''}
                                        onChange={(e) =>
                                            updateNewTool('description', e.target.value)
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Link/URL"
                                        className="edit-input edit-tool-link"
                                        value={editState.newTool.targetUrl || ''}
                                        onChange={(e) =>
                                            updateNewTool('targetUrl', e.target.value)
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Logo URL"
                                        className="edit-input edit-tool-logo"
                                        value={editState.newTool.logoUrl || ''}
                                        onChange={(e) =>
                                            updateNewTool('logoUrl', e.target.value)
                                        }
                                    />
                                </div>
                                <button
                                    className="edit-add-tool-btn"
                                    onClick={addNewTool}
                                >
                                    + Add Tool
                                </button>
                            </div>
                        </div>

                        <div className="edit-footer">
                            <button
                                className="edit-btn-cancel"
                                onClick={cancelEditingDetails}
                            >
                                Cancel
                            </button>
                            <button
                                className="edit-btn-save"
                                onClick={saveDetailsChanges}
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="subdept-detail-page">
            <div className="subdept-detail-background" />

            <div className="subdept-detail-wrapper">
                {/* Header with Back Button and Edit Button */}
                <div className="subdept-detail-header">
                    <button
                        className="subdept-detail-back-button"
                        onClick={handleBack}
                        title="Go back to department"
                    >
                        ←
                    </button>
                    <div className="subdept-detail-header-content">
                        <h1 className="subdept-detail-title">{subdepartment.name}</h1>
                        {subdepartment.description && (
                            <p className="subdept-detail-subtitle">
                                {subdepartment.description}
                            </p>
                        )}
                    </div>
                    {userIsAdmin && (
                        <button
                            className="subdept-detail-edit-btn"
                            onClick={() => setIsEditMode((v) => !v)}
                            title={isEditMode ? 'Exit edit mode' : 'Enter edit mode'}
                        >
                            {isEditMode ? '✓ Done' : '✎ Edit'}
                        </button>
                    )}
                </div>

                {/* Subdepartment Image Banner */}
                {subdepartment.imageUrl && (
                    <div className="subdept-detail-image-banner">
                        <img
                            src={subdepartment.imageUrl}
                            alt={subdepartment.name}
                            className="subdept-detail-image"
                        />
                    </div>
                )}

                {/* Content Layout */}
                <div className="subdept-detail-layout">
                    {/* Left Column */}
                    <div className="subdept-detail-left-column">
                        <div className="subdept-detail-sections-container">
                            {editState.tools && editState.tools.length > 0 ? (
                                <DepartmentSectionCard
                                    title="Tools"
                                    icon="🛠️"
                                    entries={editState.tools.map((tool) => ({
                                        id: tool.id,
                                        name: tool.name,
                                        description: tool.description,
                                        logoUrl: tool.logoUrl,
                                        targetUrl: tool.targetUrl,
                                        entryType: 'link' as const,
                                        departmentId: 'subdept',
                                        isActive: true,
                                        createdAt: new Date().toISOString(),
                                        updatedAt: new Date().toISOString(),
                                    }))}
                                    onEntryClick={(url) => window.open(url, '_blank')}
                                    isEditMode={isEditMode}
                                />
                            ) : (
                                <DepartmentSectionCard
                                    title="Tools"
                                    icon="🛠️"
                                    isEmpty={true}
                                    emptyMessage="No tools configured for this subdepartment yet"
                                    isEditMode={isEditMode}
                                />
                            )}
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="subdept-detail-right-column">
                        <div className="subdept-detail-info-card">
                            <div className="subdept-detail-info-header">
                                <h3>Information</h3>
                                {userIsAdmin && (
                                    <button
                                        className="subdept-detail-edit-link-btn"
                                        onClick={startEditingDetails}
                                        title="Edit subdepartment details"
                                    >
                                        ✎ Edit
                                    </button>
                                )}
                            </div>
                            <div className="subdept-detail-info-content">
                                <div className="subdept-detail-info-row">
                                    <span className="subdept-detail-info-label">Name</span>
                                    <span className="subdept-detail-info-value">
                                        {subdepartment.name}
                                    </span>
                                </div>
                                {subdepartment.description && (
                                    <div className="subdept-detail-info-row">
                                        <span className="subdept-detail-info-label">
                                            Description
                                        </span>
                                        <span className="subdept-detail-info-value">
                                            {subdepartment.description}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

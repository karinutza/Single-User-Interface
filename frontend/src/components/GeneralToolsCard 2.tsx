import { useState } from 'react';
import '../styles/GeneralToolsCard.css';
import type { GeneralApp } from '../data/mockGeneralApps';

interface GeneralToolsCardProps {
    apps?: GeneralApp[];
    onAppClick?: (app: GeneralApp) => void;
    isEditMode?: boolean;
}

interface EditState {
    isEditingCard: boolean;
    cardTitle: string;
    cardDescription: string;
    tools: GeneralApp[];
    newTool: Partial<GeneralApp>;
}

export default function GeneralToolsCard({
    apps = [],
    onAppClick,
    isEditMode = false,
}: GeneralToolsCardProps) {
    const [editState, setEditState] = useState<EditState>({
        isEditingCard: false,
        cardTitle: 'General',
        cardDescription: 'Applications available to everyone',
        tools: apps,
        newTool: { name: '', description: '', targetUrl: '', logoUrl: '' },
    });
    const [favorites, setFavorites] = useState<Set<string>>(new Set());

    const handleAppClick = (app: GeneralApp) => {
        if (!editState.isEditingCard) {
            if (onAppClick) {
                onAppClick(app);
            } else {
                window.open(app.targetUrl, '_blank');
            }
        }
    };

    const toggleFavorite = (appId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setFavorites((prev) => {
            const newFavorites = new Set(prev);
            if (newFavorites.has(appId)) {
                newFavorites.delete(appId);
            } else {
                newFavorites.add(appId);
            }
            return newFavorites;
        });
    };

    const startEditing = () => {
        setEditState((prev) => ({ ...prev, isEditingCard: true }));
    };

    const cancelEditing = () => {
        setEditState((prev) => ({
            ...prev,
            isEditingCard: false,
            cardTitle: 'General',
            cardDescription: 'Applications available to everyone',
            tools: apps,
            newTool: { name: '', description: '', targetUrl: '', logoUrl: '' },
        }));
    };

    const saveChanges = () => {
        console.log('Saving General card changes:', {
            title: editState.cardTitle,
            description: editState.cardDescription,
            tools: editState.tools,
        });
        setEditState((prev) => ({ ...prev, isEditingCard: false }));
        // TODO: Save to backend
    };

    const updateTool = (
        index: number,
        field: keyof GeneralApp,
        value: string
    ) => {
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
            const tool: GeneralApp = {
                id: `new-${Date.now()}`,
                name: editState.newTool.name || '',
                description: editState.newTool.description || '',
                targetUrl: editState.newTool.targetUrl || '',
                logoUrl: editState.newTool.logoUrl,
            };
            setEditState((prev) => ({
                ...prev,
                tools: [...prev.tools, tool],
                newTool: {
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
            <div className="general-tools-card general-tools-card--edit">
                <div className="general-tools-header">
                    <div className="edit-form-group">
                        <label className="edit-label">Card Title</label>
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
                    <div className="edit-form-group">
                        <label className="edit-label">Card Description</label>
                        <input
                            type="text"
                            className="edit-input"
                            value={editState.cardDescription}
                            onChange={(e) =>
                                setEditState((prev) => ({
                                    ...prev,
                                    cardDescription: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>

                <div className="general-tools-content general-tools-content--edit">
                    <div className="edit-tools-section">
                        <h4 className="edit-section-title">Edit Tools</h4>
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
                                            updateTool(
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
                                        value={tool.targetUrl}
                                        onChange={(e) =>
                                            updateTool(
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
                                        value={tool.logoUrl || ''}
                                        onChange={(e) =>
                                            updateTool(
                                                index,
                                                'logoUrl',
                                                e.target.value
                                            )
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
                                        updateNewTool(
                                            'description',
                                            e.target.value
                                        )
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
        <div className="general-tools-card">
            <div className="general-tools-header">
                <div>
                    <h3 className="general-tools-title">
                        {editState.cardTitle}
                    </h3>
                    <p className="general-tools-subtitle">
                        {editState.cardDescription}
                    </p>
                </div>
                {isEditMode && (
                    <button
                        className="general-tools-edit-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            startEditing();
                        }}
                        title="Edit General tools"
                    >
                        ✎ Edit
                    </button>
                )}
            </div>

            <div className="general-tools-content">
                {editState.tools.length === 0 ? (
                    <div className="general-tools-empty">
                        <p>No general applications configured yet</p>
                    </div>
                ) : (
                    <div className="general-tools-grid">
                        {editState.tools.map((app) => (
                            <div
                                key={app.id}
                                className="general-tool-item"
                                onClick={() => handleAppClick(app)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        handleAppClick(app);
                                    }
                                }}
                            >
                                {app.logoUrl && (
                                    <div className="general-tool-icon">
                                        <img
                                            src={app.logoUrl}
                                            alt={app.name}
                                            title={app.name}
                                        />
                                        <div className="general-tool-image-overlay" />
                                    </div>
                                )}
                                <div className="general-tool-info">
                                    <div className="general-tool-header">
                                        <h4 className="general-tool-name">
                                            {app.name}
                                        </h4>
                                        <button
                                            className="general-tool-favorite"
                                            onClick={(e) => toggleFavorite(app.id, e)}
                                            title={favorites.has(app.id) ? 'Remove from favorites' : 'Add to favorites'}
                                            aria-pressed={favorites.has(app.id)}
                                        >
                                            {favorites.has(app.id) ? '★' : '☆'}
                                        </button>
                                    </div>
                                    {app.description && (
                                        <p className="general-tool-description">
                                            {app.description}
                                        </p>
                                    )}
                                </div>
                                <div className="general-tool-arrow">→</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

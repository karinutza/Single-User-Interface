import { useState, useEffect } from 'react';
import '../components/EditModal.css';

export type EditTarget =
    | { type: 'section'; id: string; data: { title: string; description?: string } }
    | { type: 'entry'; id: string; data: { name: string; description?: string; logoUrl?: string } }
    | { type: 'subdept'; id: string; data: { name: string; description?: string; imageUrl?: string } };

interface EditModalProps {
    target: EditTarget | null;
    onClose: () => void;
    onSave: (target: EditTarget) => void;
}

export default function EditModal({ target, onClose, onSave }: EditModalProps) {
    const [formData, setFormData] = useState<EditTarget['data'] | null>(null);

    useEffect(() => {
        if (target) {
            setFormData(target.data);
        }
    }, [target]);

    if (!target || !formData) {
        return null;
    }

    const handleSave = () => {
        if (formData) {
            onSave({
                ...target,
                data: formData,
            });
        }
        onClose();
    };

    const handleInputChange = (
        field: string,
        value: string
    ) => {
        setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
    };

    return (
        <div className="edit-modal-overlay" onClick={onClose}>
            <div className="edit-modal-panel" onClick={(e) => e.stopPropagation()}>
                <div className="edit-modal-header">
                    <h2 className="edit-modal-title">
                        Edit {target.type === 'section' ? 'Section' : target.type === 'entry' ? 'Tool' : 'Subdepartment'}
                    </h2>
                    <button
                        className="edit-modal-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>

                <div className="edit-modal-content">
                    {target.type === 'section' && (
                        <>
                            <div className="form-group">
                                <label htmlFor="section-title">Section Title</label>
                                <input
                                    id="section-title"
                                    type="text"
                                    value={(formData as any).title || ''}
                                    onChange={(e) =>
                                        handleInputChange('title', e.target.value)
                                    }
                                    placeholder="e.g., Materials"
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="section-desc">Description</label>
                                <textarea
                                    id="section-desc"
                                    value={(formData as any).description || ''}
                                    onChange={(e) =>
                                        handleInputChange('description', e.target.value)
                                    }
                                    placeholder="Section description..."
                                    className="form-textarea"
                                    rows={3}
                                />
                            </div>
                        </>
                    )}

                    {target.type === 'entry' && (
                        <>
                            <div className="form-group">
                                <label htmlFor="entry-name">Tool Name</label>
                                <input
                                    id="entry-name"
                                    type="text"
                                    value={(formData as any).name || ''}
                                    onChange={(e) =>
                                        handleInputChange('name', e.target.value)
                                    }
                                    placeholder="e.g., QCLot"
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="entry-desc">Description</label>
                                <textarea
                                    id="entry-desc"
                                    value={(formData as any).description || ''}
                                    onChange={(e) =>
                                        handleInputChange('description', e.target.value)
                                    }
                                    placeholder="Tool description..."
                                    className="form-textarea"
                                    rows={3}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="entry-logo">Logo URL</label>
                                <input
                                    id="entry-logo"
                                    type="text"
                                    value={(formData as any).logoUrl || ''}
                                    onChange={(e) =>
                                        handleInputChange('logoUrl', e.target.value)
                                    }
                                    placeholder="https://..."
                                    className="form-input"
                                />
                            </div>
                            {(formData as any).logoUrl && (
                                <div className="form-preview">
                                    <img
                                        src={(formData as any).logoUrl}
                                        alt="Logo preview"
                                        className="logo-preview"
                                    />
                                </div>
                            )}
                        </>
                    )}

                    {target.type === 'subdept' && (
                        <>
                            <div className="form-group">
                                <label htmlFor="subdept-name">Subdepartment Name</label>
                                <input
                                    id="subdept-name"
                                    type="text"
                                    value={(formData as any).name || ''}
                                    onChange={(e) =>
                                        handleInputChange('name', e.target.value)
                                    }
                                    placeholder="e.g., Manufacturing"
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="subdept-desc">Description</label>
                                <textarea
                                    id="subdept-desc"
                                    value={(formData as any).description || ''}
                                    onChange={(e) =>
                                        handleInputChange('description', e.target.value)
                                    }
                                    placeholder="Subdepartment description..."
                                    className="form-textarea"
                                    rows={3}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="subdept-image">Image URL</label>
                                <input
                                    id="subdept-image"
                                    type="text"
                                    value={(formData as any).imageUrl || ''}
                                    onChange={(e) =>
                                        handleInputChange('imageUrl', e.target.value)
                                    }
                                    placeholder="https://..."
                                    className="form-input"
                                />
                            </div>
                            {(formData as any).imageUrl && (
                                <div className="form-preview">
                                    <img
                                        src={(formData as any).imageUrl}
                                        alt="Image preview"
                                        className="image-preview"
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="edit-modal-footer">
                    <button
                        className="btn-cancel"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn-save"
                        onClick={handleSave}
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}

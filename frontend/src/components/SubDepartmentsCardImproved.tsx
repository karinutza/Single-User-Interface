import { useState } from 'react';
import '../styles/SubDepartmentsCardImproved.css';
import type { SubDepartment } from '../data/mockSubdepartments';

interface SubDepartmentsCardProps {
    subdepartments?: SubDepartment[];
    onViewDetails?: (id: string) => void;
    title?: string;
    isEditMode?: boolean;
}

export default function SubDepartmentsCard({
    subdepartments = [],
    onViewDetails,
    title = 'Subdepartments',
    isEditMode = false,
}: SubDepartmentsCardProps) {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [cardTitle, setCardTitle] = useState(title);
    const handleSaveTitle = () => {
        setIsEditingTitle(false);
        console.log('Saving subdepartments title:', cardTitle);
        // TODO: Save to backend
    };

    const handleCancelTitle = () => {
        setCardTitle(title);
        setIsEditingTitle(false);
    };

    if (isEditingTitle) {
        return (
            <div className="subdepartments-card subdepartments-card--edit">
                <div className="subdepartments-card-header">
                    <div className="edit-form-group">
                        <label className="edit-label">Card Title</label>
                        <input
                            type="text"
                            className="edit-input"
                            value={cardTitle}
                            onChange={(e) => setCardTitle(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="edit-footer">
                        <button
                            className="edit-btn-cancel"
                            onClick={handleCancelTitle}
                        >
                            Cancel
                        </button>
                        <button
                            className="edit-btn-save"
                            onClick={handleSaveTitle}
                        >
                            Save
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="subdepartments-card">
            <div className="subdepartments-card-header">
                <h3 className="subdepartments-card-title">{cardTitle}</h3>
                {isEditMode ? (
                    <button
                        className="subdepartments-card-edit-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingTitle(true);
                        }}
                        title="Edit subdepartments title"
                    >
                        ✎ Edit
                    </button>
                ) : (
                    <span className="subdepartments-card-badge">
                        {subdepartments.length}
                    </span>
                )}
            </div>

            <div className="subdepartments-card-content">
                {subdepartments.length === 0 ? (
                    <div className="subdepartments-card-empty">
                        <p>No subdepartments available</p>
                    </div>
                ) : (
                    <div className="subdepartments-grid">
                        {subdepartments.map((subdept) => (
                            <div
                                key={subdept.id}
                                className="subdepartment-card-item"
                                onClick={() => onViewDetails?.(subdept.id)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        onViewDetails?.(subdept.id);
                                    }
                                }}
                            >
                                {subdept.imageUrl && (
                                    <div className="subdepartment-image-container">
                                        <img
                                            src={subdept.imageUrl}
                                            alt={subdept.name}
                                            className="subdepartment-image"
                                        />
                                        <div className="subdepartment-image-overlay" />
                                    </div>
                                )}

                                <div className="subdepartment-content">
                                    <h4 className="subdepartment-name">
                                        {subdept.name}
                                    </h4>
                                    {subdept.description && (
                                        <p className="subdepartment-description">
                                            {subdept.description}
                                        </p>
                                    )}
                                </div>

                                <div className="subdepartment-arrow">→</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

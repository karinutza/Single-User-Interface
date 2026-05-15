import { useState } from 'react';
import '../styles/DepartmentCard.css';
import { mockT2Clients } from '../data/mockT2Clients';

interface ReportingMetric {
    label: string;
    value: string | number;
}

interface ReportingProductionCardProps {
    metrics?: ReportingMetric[];
    onViewAll?: () => void;
    isEditMode?: boolean;
}

export default function ReportingProductionCard({
    metrics = [],
    onViewAll,
    isEditMode = false,
}: ReportingProductionCardProps) {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [cardTitle, setCardTitle] = useState('Reporting / Production');
    // Show client previews if no metrics
    const showClients = metrics.length === 0;
    const clientsToShow = mockT2Clients.slice(0, 6);

    const handleSaveTitle = () => {
        setIsEditingTitle(false);
        console.log('Saving reporting card title:', cardTitle);
        // TODO: Save to backend
    };

    const handleCancelTitle = () => {
        setCardTitle('Reporting / Production');
        setIsEditingTitle(false);
    };

    if (isEditingTitle) {
        return (
            <div className="department-card department-card--edit" onClick={(e) => e.stopPropagation()}>
                <div className="department-card-header">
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
        <div className="department-card">
            <div className="department-card-header">
                <h3 className="department-card-title">{cardTitle}</h3>
                {isEditMode ? (
                    <button
                        className="view-all-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingTitle(true);
                        }}
                    >
                        ✎ Edit
                    </button>
                ) : showClients && onViewAll ? (
                    <button
                        className="view-all-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewAll();
                        }}
                    >
                        View All →
                    </button>
                ) : null}
            </div>

            <div className="department-card-content">
                {showClients ? (
                    <div className="t2-clients-preview">
                        {clientsToShow.map((client) => (
                            <div key={client.id} className="t2-client-preview-card">
                                {client.imageUrl && (
                                    <img
                                        src={client.imageUrl}
                                        alt={client.name}
                                        className="t2-client-preview-image"
                                    />
                                )}
                                <div className="t2-client-preview-info">
                                    <h4 className="t2-client-preview-name">
                                        {client.name}
                                    </h4>
                                    {client.code && (
                                        <p className="t2-client-preview-code">
                                            {client.code}
                                        </p>
                                    )}
                                    <span className="t2-client-preview-badge">
                                        {client.apps.length} apps
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="metrics-grid">
                        {metrics.map((metric, index) => (
                            <div key={index} className="metric-item">
                                <p className="metric-label">{metric.label}</p>
                                <p className="metric-value">{metric.value}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

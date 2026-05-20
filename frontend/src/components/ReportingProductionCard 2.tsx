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
    const [cardTitle, setCardTitle] = useState('Clients');
    const [expandedClientId, setExpandedClientId] = useState<string | null>(null);

    // Show client previews if no metrics
    const showClients = metrics.length === 0;

    const handleSaveTitle = () => {
        setIsEditingTitle(false);
        console.log('Saving reporting card title:', cardTitle);
        // TODO: Save to backend
    };

    const handleCancelTitle = () => {
        setCardTitle('Clients');
        setIsEditingTitle(false);
    };

    // Update card title when in metrics mode (if needed in future)
    const displayTitle = showClients ? 'Clients' : cardTitle;

    const toggleClientExpand = (clientId: string) => {
        setExpandedClientId(expandedClientId === clientId ? null : clientId);
    };

    const handleAppClick = (appUrl: string) => {
        window.open(appUrl, '_blank');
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
                <h3 className="department-card-title">{displayTitle}</h3>
                {isEditMode && (
                    <button
                        className="view-all-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingTitle(true);
                        }}
                    >
                        ✎ Edit
                    </button>
                )}
            </div>

            <div className="department-card-content">
                {showClients ? (
                    <div className="t2-clients-preview">
                        {mockT2Clients.map((client) => (
                            <div key={client.id}>
                                <div
                                    className="t2-client-preview-card"
                                    onClick={() => toggleClientExpand(client.id)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            toggleClientExpand(client.id);
                                        }
                                    }}
                                >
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
                                    <span
                                        style={{
                                            marginLeft: 'auto',
                                            fontSize: '20px',
                                            color: '#4f7cfe',
                                            transition: 'transform 0.3s ease',
                                            transform: expandedClientId === client.id ? 'rotate(180deg)' : 'rotate(0deg)',
                                        }}
                                    >
                                        ▼
                                    </span>
                                </div>

                                {/* Expandable Apps List */}
                                {expandedClientId === client.id && (
                                    <div className="t2-client-apps-list">
                                        {client.apps.map((app) => (
                                            <div
                                                key={app.id}
                                                className="t2-client-app-item"
                                                onClick={() => handleAppClick(app.url)}
                                                role="button"
                                                tabIndex={0}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        handleAppClick(app.url);
                                                    }
                                                }}
                                            >
                                                <div>
                                                    <h5 className="t2-app-name">{app.name}</h5>
                                                    {app.description && (
                                                        <p className="t2-app-description">
                                                            {app.description}
                                                        </p>
                                                    )}
                                                </div>
                                                <span className="t2-app-arrow">→</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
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

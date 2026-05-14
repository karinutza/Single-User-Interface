import '../styles/DepartmentCard.css';
import { mockT2Clients } from '../data/mockT2Clients';

interface ReportingMetric {
    label: string;
    value: string | number;
}

interface ReportingProductionCardProps {
    metrics?: ReportingMetric[];
    lastUpdated?: string;
    onViewAll?: () => void;
}

export default function ReportingProductionCard({
    metrics = [],
    lastUpdated,
    onViewAll,
}: ReportingProductionCardProps) {
    // Show client previews if no metrics
    const showClients = metrics.length === 0;
    const clientsToShow = mockT2Clients.slice(0, 6);

    return (
        <div className="department-card">
            <div className="department-card-header">
                <div>
                    <h3 className="department-card-title">Reporting / Production</h3>
                    {lastUpdated && (
                        <span className="department-card-meta">
                            Updated: {lastUpdated}
                        </span>
                    )}
                </div>
                {showClients && onViewAll && (
                    <button
                        className="view-all-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewAll();
                        }}
                    >
                        View All →
                    </button>
                )}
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

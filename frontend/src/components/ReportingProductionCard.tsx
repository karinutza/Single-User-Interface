import React from 'react';
import '../styles/DepartmentCard.css';

interface ReportingMetric {
    label: string;
    value: string | number;
}

interface ReportingProductionCardProps {
    metrics?: ReportingMetric[];
    lastUpdated?: string;
}

export default function ReportingProductionCard({
    metrics = [],
    lastUpdated,
}: ReportingProductionCardProps) {
    return (
        <div className="department-card">
            <div className="department-card-header">
                <h3 className="department-card-title">Reporting / Production</h3>
                {lastUpdated && (
                    <span className="department-card-meta">
                        Updated: {lastUpdated}
                    </span>
                )}
            </div>

            <div className="department-card-content">
                {metrics.length === 0 ? (
                    <div className="department-card-empty">
                        <p>No reporting data available</p>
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

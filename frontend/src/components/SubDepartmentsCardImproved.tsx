import React from 'react';
import '../styles/SubDepartmentsCardImproved.css';
import type { SubDepartment } from '../data/mockSubdepartments';

interface SubDepartmentsCardProps {
    subdepartments?: SubDepartment[];
    onViewDetails?: (id: string) => void;
    title?: string;
}

export default function SubDepartmentsCard({
    subdepartments = [],
    onViewDetails,
    title = 'Subdepartments',
}: SubDepartmentsCardProps) {
    return (
        <div className="subdepartments-card">
            <div className="subdepartments-card-header">
                <h3 className="subdepartments-card-title">{title}</h3>
                <span className="subdepartments-card-badge">
                    {subdepartments.length}
                </span>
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

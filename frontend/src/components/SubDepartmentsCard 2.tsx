import React from 'react';
import '../styles/DepartmentCard.css';

interface SubDepartment {
    id: string;
    name: string;
    description?: string;
}

interface SubDepartmentsCardProps {
    subdepartments?: SubDepartment[];
    onViewDetails?: (id: string) => void;
}

export default function SubDepartmentsCard({
    subdepartments = [],
    onViewDetails,
}: SubDepartmentsCardProps) {
    return (
        <div className="department-card">
            <div className="department-card-header">
                <h3 className="department-card-title">Subdepartments</h3>
                <span className="department-card-badge">{subdepartments.length}</span>
            </div>

            <div className="department-card-content">
                {subdepartments.length === 0 ? (
                    <div className="department-card-empty">
                        <p>No subdepartments yet</p>
                    </div>
                ) : (
                    <ul className="subdepartment-list">
                        {subdepartments.map((sub) => (
                            <li key={sub.id} className="subdepartment-item">
                                <div className="subdepartment-info">
                                    <h4 className="subdepartment-name">{sub.name}</h4>
                                    {sub.description && (
                                        <p className="subdepartment-description">
                                            {sub.description}
                                        </p>
                                    )}
                                </div>
                                {onViewDetails && (
                                    <button
                                        className="subdepartment-action"
                                        onClick={() => onViewDetails(sub.id)}
                                        title="View details"
                                    >
                                        →
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

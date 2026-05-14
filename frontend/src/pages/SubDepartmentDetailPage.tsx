import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import DepartmentSectionCard from '../components/DepartmentSectionCard';
import { mockSubdepartments } from '../data/mockSubdepartments';
import '../pages/SubDepartmentDetailPage.css';

export default function SubDepartmentDetailPage() {
    const { id } = useParams({ from: '/subdepartment/$id' });
    const navigate = useNavigate();
    const [subdepartment, setSubdepartment] = useState<typeof mockSubdepartments[0] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate loading subdepartment data
        setIsLoading(true);
        setTimeout(() => {
            const found = mockSubdepartments.find((sd) => sd.id === id);
            setSubdepartment(found || null);
            setIsLoading(false);
        }, 300);
    }, [id]);

    const handleBack = () => {
        navigate({ to: '/departement' });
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

    return (
        <div className="subdept-detail-page">
            <div className="subdept-detail-background" />

            <div className="subdept-detail-wrapper">
                {/* Header with Back Button */}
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
                            <DepartmentSectionCard
                                title="Category Apps"
                                icon="📦"
                                isEmpty={true}
                                emptyMessage="No category apps configured for this subdepartment yet"
                            />

                            <DepartmentSectionCard
                                title="Links"
                                icon="🔗"
                                isEmpty={true}
                                emptyMessage="No links configured for this subdepartment yet"
                            />

                            <DepartmentSectionCard
                                title="Requests"
                                icon="📋"
                                isEmpty={true}
                                emptyMessage="No requests available"
                            />

                            <DepartmentSectionCard
                                title="Reporting"
                                icon="📊"
                                isEmpty={true}
                                emptyMessage="No reporting data available"
                            />
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="subdept-detail-right-column">
                        <div className="subdept-detail-info-card">
                            <div className="subdept-detail-info-header">
                                <h3>Information</h3>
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
                                {subdepartment.createdAt && (
                                    <div className="subdept-detail-info-row">
                                        <span className="subdept-detail-info-label">
                                            Created
                                        </span>
                                        <span className="subdept-detail-info-value">
                                            {new Date(
                                                subdepartment.createdAt
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                                <div className="subdept-detail-info-row">
                                    <span className="subdept-detail-info-label">Status</span>
                                    <span
                                        className={`subdept-detail-info-badge ${subdepartment.isActive ? 'active' : 'inactive'}`}
                                    >
                                        {subdepartment.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

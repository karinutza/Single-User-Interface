import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import GeneralToolsCard from '../components/GeneralToolsCard';
import ReportingProductionCard from '../components/ReportingProductionCard';
import { mockGeneralApps } from '../data/mockGeneralApps';
import { MOCK_ADMIN_TEST_USER } from '../data/mockTestUser';
import { useAuth } from '../features/auth/hooks';
import { isAdmin } from '../lib/utils';
import './DepartmentPage.css';

export default function GeneralPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isEditMode, setIsEditMode] = useState(false);
    const [reportingMetrics] = useState([]);

    // Use real user if available, otherwise use test admin user
    const effectiveUser = user ?? MOCK_ADMIN_TEST_USER;
    const userIsAdmin = isAdmin(effectiveUser);

    const handleBackToDashboard = () => {
        navigate({ to: '/dashboard' });
    };

    return (
        <div className="department-page">
            <div className="department-page-background" />

            <div className="department-page-wrapper">
                <div className="department-page-header">
                    <div>
                        <button
                            className="department-back-btn"
                            onClick={handleBackToDashboard}
                            title="Back to Dashboard"
                        >
                            ← Back
                        </button>
                        <h1 className="department-page-title">⭐ General</h1>
                        <p className="department-page-subtitle">
                            Applications available to everyone
                        </p>
                    </div>
                    {userIsAdmin && (
                        <button
                            className="department-edit-btn"
                            onClick={() => setIsEditMode((v) => !v)}
                            title={isEditMode ? 'Exit edit mode' : 'Enter edit mode'}
                        >
                            {isEditMode ? '✓ Done' : '✎ Edit'}
                        </button>
                    )}
                </div>

                <div className="department-page-layout">
                    {/* Single Column Layout */}
                    <div className="department-left-column">
                        <div className="department-sections-container">
                            {/* General Tools/Apps Card */}
                            <GeneralToolsCard
                                apps={mockGeneralApps}
                                isEditMode={isEditMode}
                            />

                            {/* Reporting / Production Card (Clients) */}
                            <ReportingProductionCard
                                metrics={reportingMetrics}
                                isEditMode={isEditMode}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

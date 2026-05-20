import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import DepartmentToolsCard from '../components/DepartmentToolsCard';
import SubDepartmentsCard from '../components/SubDepartmentsCardImproved';
import { mockSubdepartments } from '../data/mockSubdepartments';
import { mockDepartmentEntries } from '../data/mockDepartmentEntries';
import { MOCK_ADMIN_TEST_USER } from '../data/mockTestUser';
import { useAuth } from '../features/auth/hooks';
import { isAdmin } from '../lib/utils';
import '../pages/DepartmentPage.css';

// Configure this for each department page
interface DepartmentPageProps {
    departmentName: string;
    departmentIcon: string;
    departmentKey: string;
    description?: string;
}

export default function DepartmentPage({
    departmentName,
    departmentIcon,
    departmentKey,
    description,
}: DepartmentPageProps) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isEditMode, setIsEditMode] = useState(false);

    // Use real user if available, otherwise use test admin user
    const effectiveUser = user ?? MOCK_ADMIN_TEST_USER;
    const userIsAdmin = isAdmin(effectiveUser);

    // Get tools/entries for this department
    const departmentTools = mockDepartmentEntries.filter(
        (entry) => entry.departmentId === departmentKey
    );

    // Get subdepartments for this department
    const departmentSubdepartments = mockSubdepartments.filter(
        (sub) => String(sub.parentDepartmentId).toLowerCase().includes(departmentKey.toLowerCase())
    );

    const handleViewSubdepartment = (id: string) => {
        navigate({ to: '/subdepartment/$id', params: { id } });
    };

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
                        <h1 className="department-page-title">
                            {departmentIcon} {departmentName}
                        </h1>
                        {description && (
                            <p className="department-page-subtitle">
                                {description}
                            </p>
                        )}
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
                    {/* Left Column - Department Tools */}
                    <div className="department-left-column">
                        <div className="department-sections-container">
                            <DepartmentToolsCard
                                title={`${departmentName} Tools`}
                                icon={departmentIcon}
                                tools={departmentTools}
                                isEditMode={isEditMode}
                            />
                        </div>
                    </div>

                    {/* Right Column - Subdepartments */}
                    {departmentSubdepartments.length > 0 && (
                        <div className="department-right-column">
                            <SubDepartmentsCard
                                subdepartments={departmentSubdepartments}
                                onViewDetails={handleViewSubdepartment}
                                title="Subdepartments"
                                isEditMode={isEditMode}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

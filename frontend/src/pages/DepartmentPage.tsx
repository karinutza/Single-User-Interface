import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import DepartmentSectionCard from '../components/DepartmentSectionCard';
import GeneralToolsCard from '../components/GeneralToolsCard';
import SubDepartmentsCard from '../components/SubDepartmentsCardImproved';
import ReportingProductionCard from '../components/ReportingProductionCard';
import EditPanel from '../components/EditPanel';
import { mockGeneralApps } from '../data/mockGeneralApps';
import { mockSubdepartments } from '../data/mockSubdepartments';
import { entriesByDepartment } from '../data/mockDepartmentEntries';
import { MOCK_ADMIN_TEST_USER } from '../data/mockTestUser';
import { useAuth } from '../features/auth/hooks';
import { isAdmin } from '../lib/utils';
import '../pages/DepartmentPage.css';

const departmentSections = [
    { key: 'materials', title: 'Materials', icon: '🏭' },
    { key: 'quality', title: 'Quality', icon: '✅' },
    { key: 'engineering', title: 'Engineering', icon: '⚙️' },
    { key: 'finance', title: 'Finance', icon: '💰' },
    { key: 'hr', title: 'Human Resources', icon: '👥' },
    { key: 'ci', title: 'Cost Initiative', icon: '📉' },
    { key: 'production', title: 'Production', icon: '🏢' },
    { key: 'it', title: 'Information Technology', icon: '💻' },
];

// Build ordered sections: user's dept first, then General, then others
function getOrderedSections(userDeptId: string | undefined) {
    if (!userDeptId) return departmentSections;

    const userDeptKey = Object.entries({
        'dept-materials': 'materials',
        'dept-quality': 'quality',
        'dept-engineering': 'engineering',
        'dept-finance': 'finance',
        'dept-hr': 'hr',
        'dept-ci': 'ci',
        'dept-production': 'production',
        'dept-it': 'it',
    }).find(([k]) => k === userDeptId)?.[1];

    if (!userDeptKey) return departmentSections;

    const userDept = departmentSections.find((d) => d.key === userDeptKey);
    const others = departmentSections.filter((d) => d.key !== userDeptKey);

    return userDept ? [userDept, ...others] : departmentSections;
}

export default function DepartmentPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
    const [reportingMetrics] = useState([]);

    // Use real user if available, otherwise use test admin user
    const effectiveUser = user ?? MOCK_ADMIN_TEST_USER;
    const userIsAdmin = isAdmin(effectiveUser);
    const orderedSections = getOrderedSections(effectiveUser?.departmentId);

    const handleViewSubdepartment = (id: string) => {
        navigate({ to: '/subdepartment/$id', params: { id } });
    };

    const handleViewT2Reporting = () => {
        navigate({ to: '/t2-reporting' });
    };

    const handleEntryClick = (targetUrl: string) => {
        window.open(targetUrl, '_blank');
    };

    const handleAskPermission = (entryId: string, entryName: string) => {
        // TODO: Later, this will trigger a notification request to admins
        alert(`Permission requested for: ${entryName}`);
    };

    const handleEditPanelSave = (data: any) => {
        // TODO: Later, this will save to backend
        console.log('Edit panel saved:', data);
        setIsEditPanelOpen(false);
    };

    return (
        <div className="department-page">
            <div className="department-page-background" />

            <div className="department-page-wrapper">
                <div className="department-page-header">
                    <div>
                        <h1 className="department-page-title">Department</h1>
                        <p className="department-page-subtitle">
                            Access company tools, departments, and resources
                        </p>
                    </div>
                    {userIsAdmin && (
                        <button
                            className="department-edit-btn"
                            onClick={() => setIsEditPanelOpen(true)}
                            title="Edit department content"
                        >
                            ✎ Edit
                        </button>
                    )}
                </div>

                <div className="department-page-layout">
                    {/* Left Column */}
                    <div className="department-left-column">
                        <div className="department-sections-container">
                            {/* General Tools/Apps Card */}
                            <GeneralToolsCard apps={mockGeneralApps} />

                            {/* Department Sections */}
                            {orderedSections.map((dept) => {
                                const entries = entriesByDepartment[dept.key as keyof typeof entriesByDepartment];
                                return (
                                    <DepartmentSectionCard
                                        key={dept.key}
                                        title={dept.title}
                                        icon={dept.icon}
                                        entries={entries}
                                        userDepartmentId={effectiveUser?.departmentId}
                                        onEntryClick={handleEntryClick}
                                        onAskPermission={handleAskPermission}
                                        isEmpty={entries.length === 0}
                                        emptyMessage={`No tools available in ${dept.title}`}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="department-right-column">
                        {/* Subdepartments Card */}
                        <SubDepartmentsCard
                            subdepartments={mockSubdepartments}
                            onViewDetails={handleViewSubdepartment}
                            title="Subdepartments"
                        />

                        {/* Reporting / Production Card */}
                        <div
                            className="reporting-production-card-clickable"
                            onClick={handleViewT2Reporting}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    handleViewT2Reporting();
                                }
                            }}
                        >
                            <ReportingProductionCard
                                metrics={reportingMetrics}
                                lastUpdated="Today at 12:00 PM"
                                onViewAll={handleViewT2Reporting}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <EditPanel
                isOpen={isEditPanelOpen}
                departmentSections={departmentSections}
                entries={entriesByDepartment}
                subdepartments={mockSubdepartments}
                onClose={() => setIsEditPanelOpen(false)}
                onSave={handleEditPanelSave}
            />
        </div>
    );
}

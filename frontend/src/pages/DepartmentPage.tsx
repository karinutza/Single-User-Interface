import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import DepartmentSectionCard from '../components/DepartmentSectionCard';
import GeneralToolsCard from '../components/GeneralToolsCard';
import SubDepartmentsCard from '../components/SubDepartmentsCardImproved';
import ReportingProductionCard from '../components/ReportingProductionCard';
import { mockGeneralApps } from '../data/mockGeneralApps';
import { mockSubdepartments } from '../data/mockSubdepartments';
import { entriesByDepartment } from '../data/mockDepartmentEntries';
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

export default function DepartmentPage() {
    const navigate = useNavigate();
    const [reportingMetrics] = useState([]);

    const handleViewSubdepartment = (id: string) => {
        navigate({ to: '/subdepartment/$id', params: { id } });
    };

    const handleViewT2Reporting = () => {
        navigate({ to: '/t2-reporting' });
    };

    const handleEntryClick = (targetUrl: string) => {
        window.open(targetUrl, '_blank');
    };

    return (
        <div className="department-page">
            <div className="department-page-background" />

            <div className="department-page-wrapper">
                <div className="department-page-header">
                    <h1 className="department-page-title">Department</h1>
                    <p className="department-page-subtitle">
                        Access company tools, departments, and resources
                    </p>
                </div>

                <div className="department-page-layout">
                    {/* Left Column */}
                    <div className="department-left-column">
                        <div className="department-sections-container">
                            {/* General Tools/Apps Card */}
                            <GeneralToolsCard apps={mockGeneralApps} />

                            {/* Department Sections */}
                            {departmentSections.map((dept) => {
                                const entries = entriesByDepartment[dept.key as keyof typeof entriesByDepartment];
                                return (
                                    <DepartmentSectionCard
                                        key={dept.key}
                                        title={dept.title}
                                        icon={dept.icon}
                                        entries={entries}
                                        onEntryClick={handleEntryClick}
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
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { useState, useEffect } from 'react';
import './HistoryActivityPage.css';

interface ActivityLog {
    id: string;
    userId: string;
    username: string;
    action: string;
    description: string;
    tool: string;
    timestamp: Date;
    note?: string;
}

type SortOption = 'recent' | 'oldest' | 'tool';

const AVAILABLE_TOOLS_FILTER = [
    { id: 'all', label: 'All Tools' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'reports', label: 'Reports' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' },
    { id: 'users', label: 'User Management' },
    { id: 'export', label: 'Export Data' },
];

export default function HistoryActivityPage() {
    const [activities, setActivities] = useState<ActivityLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [sortBy, setSortBy] = useState<SortOption>('recent');
    const [filterTool, setFilterTool] = useState('all');
    const [error, setError] = useState('');

    useEffect(() => {
        const loadActivities = async () => {
            try {
                setIsLoading(true);
                // Mock data for now - replace with actual API call when backend is ready
                const now = new Date();
                const mockActivities: ActivityLog[] = [
                    {
                        id: '1',
                        userId: '1',
                        username: 'John Doe',
                        action: 'User Created',
                        description: 'Created new user account',
                        tool: 'users',
                        timestamp: new Date(now.getTime() - 5 * 60000),
                        note: 'New team member onboarding',
                    },
                    {
                        id: '2',
                        userId: '2',
                        username: 'Jane Smith',
                        action: 'Report Generated',
                        description: 'Generated monthly sales report',
                        tool: 'reports',
                        timestamp: new Date(now.getTime() - 15 * 60000),
                        note: 'Q2 2026 performance metrics',
                    },
                    {
                        id: '3',
                        userId: '4',
                        username: 'Alice Brown',
                        action: 'Settings Updated',
                        description: 'Updated system settings',
                        tool: 'settings',
                        timestamp: new Date(now.getTime() - 1 * 3600000),
                        note: 'Changed notification preferences',
                    },
                    {
                        id: '4',
                        userId: '1',
                        username: 'John Doe',
                        action: 'Data Exported',
                        description: 'Exported user data to CSV',
                        tool: 'export',
                        timestamp: new Date(now.getTime() - 2 * 3600000),
                        note: 'Annual audit export',
                    },
                    {
                        id: '5',
                        userId: '2',
                        username: 'Jane Smith',
                        action: 'Analytics Viewed',
                        description: 'Accessed analytics dashboard',
                        tool: 'analytics',
                        timestamp: new Date(now.getTime() - 3 * 3600000),
                    },
                    {
                        id: '6',
                        userId: '3',
                        username: 'Bob Johnson',
                        action: 'Password Changed',
                        description: 'User changed their password',
                        tool: 'users',
                        timestamp: new Date(now.getTime() - 24 * 3600000),
                    },
                    {
                        id: '7',
                        userId: '4',
                        username: 'Alice Brown',
                        action: 'Permissions Modified',
                        description: 'User permissions updated',
                        tool: 'users',
                        timestamp: new Date(now.getTime() - 48 * 3600000),
                        note: 'Restricted export access',
                    },
                    {
                        id: '8',
                        userId: '1',
                        username: 'John Doe',
                        action: 'Dashboard Accessed',
                        description: 'User logged into dashboard',
                        tool: 'dashboard',
                        timestamp: new Date(now.getTime() - 72 * 3600000),
                    },
                ];
                setActivities(mockActivities);
            } catch (err) {
                setError('Failed to load activity history');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        loadActivities();
    }, []);

    const getFilteredAndSortedActivities = () => {
        let filtered = activities;

        if (filterTool !== 'all') {
            filtered = filtered.filter((activity) => activity.tool === filterTool);
        }

        return [...filtered].sort((a, b) => {
            if (sortBy === 'recent') return b.timestamp.getTime() - a.timestamp.getTime();
            if (sortBy === 'oldest') return a.timestamp.getTime() - b.timestamp.getTime();
            if (sortBy === 'tool') return a.tool.localeCompare(b.tool);
            return 0;
        });
    };

    const formatDate = (date: Date) => {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getToolColor = (tool: string): { bg: string; text: string } => {
        const toolColors: Record<string, { bg: string; text: string }> = {
            dashboard: { bg: '#dbeafe', text: '#0c4a6e' },
            reports:   { bg: '#dcfce7', text: '#14532d' },
            analytics: { bg: '#fef3c7', text: '#78350f' },
            settings:  { bg: '#f3e8ff', text: '#581c87' },
            users:     { bg: '#fecaca', text: '#7f1d1d' },
            export:    { bg: '#e0e7ff', text: '#312e81' },
        };
        return toolColors[tool] ?? { bg: '#f3f4f6', text: '#374151' };
    };

    const displayActivities = getFilteredAndSortedActivities();

    // Suppress unused variable warning until backend wires this up
    void error;

    return (
        <div className="hap-container">
            <div className="hap-background" />

            <div className="hap-wrapper">
                <div className="hap-content">
                    {/* Header */}
                    <div className="hap-header">
                        <div>
                            <h1 className="hap-title">Activity History</h1>
                            <p className="hap-subtitle">
                                View all actions and modifications made in the system
                            </p>
                        </div>
                        <div className="hap-header-stats">
                            <div className="hap-stat-card">
                                <div className="hap-stat-number">{activities.length}</div>
                                <div className="hap-stat-label">Total Activities</div>
                            </div>
                        </div>
                    </div>

                    {/* Filters and Sorting */}
                    <div className="hap-controls-container">
                        <div className="hap-filter-group">
                            <label className="hap-filter-label">Sort by</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                className="hap-select"
                            >
                                <option value="recent">Most Recent</option>
                                <option value="oldest">Oldest</option>
                                <option value="tool">Department/Feature</option>
                            </select>
                        </div>

                        <div className="hap-filter-group">
                            <label className="hap-filter-label">Filter by Department</label>
                            <select
                                value={filterTool}
                                onChange={(e) => setFilterTool(e.target.value)}
                                className="hap-select"
                            >
                                {AVAILABLE_TOOLS_FILTER.map((tool) => (
                                    <option key={tool.id} value={tool.id}>
                                        {tool.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="hap-loading-container">
                            <div className="hap-spinner" />
                            <p>Loading activity history...</p>
                        </div>
                    )}

                    {/* Activity Table */}
                    {!isLoading && displayActivities.length > 0 && (
                        <div className="hap-table-container">
                            <div className="hap-table-wrapper">
                                <table className="hap-table">
                                    <thead>
                                        <tr className="hap-table-header-row">
                                            <th className="hap-table-cell hap-table-header">User</th>
                                            <th className="hap-table-cell hap-table-header">Action</th>
                                            <th className="hap-table-cell hap-table-header">Department</th>
                                            <th className="hap-table-cell hap-table-header">Timestamp</th>
                                            <th className="hap-table-cell hap-table-header">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayActivities.map((activity) => {
                                            const toolColor = getToolColor(activity.tool);
                                            return (
                                                <tr key={activity.id} className="hap-table-row">
                                                    <td className="hap-table-cell">
                                                        <span className="hap-username">{activity.username}</span>
                                                    </td>
                                                    <td className="hap-table-cell">
                                                        <span className="hap-action-badge">{activity.action}</span>
                                                    </td>
                                                    <td className="hap-table-cell">
                                                        {/* Tool badge colours are data-driven, so bg/text stay inline */}
                                                        <span
                                                            className="hap-tool-badge"
                                                            style={{
                                                                backgroundColor: toolColor.bg,
                                                                color: toolColor.text,
                                                            }}
                                                        >
                                                            {AVAILABLE_TOOLS_FILTER.find((t) => t.id === activity.tool)?.label}
                                                        </span>
                                                    </td>
                                                    <td className="hap-table-cell">
                                                        <div className="hap-timestamp-column">
                                                            <div className="hap-time-relative">
                                                                {formatDate(activity.timestamp)}
                                                            </div>
                                                            <div className="hap-time-absolute">
                                                                {activity.timestamp.toLocaleString('en-US', {
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    year: '2-digit',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                })}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="hap-table-cell">
                                                        <div className="hap-details-column">
                                                            <div className="hap-description">
                                                                {activity.description}
                                                            </div>
                                                            {activity.note && (
                                                                <div className="hap-note">
                                                                    <span className="hap-note-label">Note:</span>{' '}
                                                                    {activity.note}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!isLoading && displayActivities.length === 0 && (
                        <div className="hap-empty-state">
                            <div className="hap-empty-icon">📋</div>
                            <h3 className="hap-empty-title">No activities found</h3>
                            <p className="hap-empty-text">
                                {filterTool !== 'all'
                                    ? 'No activities found for the selected tool.'
                                    : 'No activity history available yet.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
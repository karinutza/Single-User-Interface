import { useState, useEffect } from 'react';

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

        // Filter by tool
        if (filterTool !== 'all') {
            filtered = filtered.filter((activity) => activity.tool === filterTool);
        }

        // Sort
        const sorted = [...filtered].sort((a, b) => {
            if (sortBy === 'recent') {
                return b.timestamp.getTime() - a.timestamp.getTime();
            } else if (sortBy === 'oldest') {
                return a.timestamp.getTime() - b.timestamp.getTime();
            } else if (sortBy === 'tool') {
                return a.tool.localeCompare(b.tool);
            }
            return 0;
        });

        return sorted;
    };

    const formatDate = (date: Date) => {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            return 'Just now';
        } else if (diffMins < 60) {
            return `${diffMins}m ago`;
        } else if (diffHours < 24) {
            return `${diffHours}h ago`;
        } else if (diffDays < 7) {
            return `${diffDays}d ago`;
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
                hour: '2-digit',
                minute: '2-digit',
            });
        }
    };

    const getToolColor = (tool: string) => {
        const toolColors: { [key: string]: { bg: string; text: string } } = {
            dashboard: { bg: '#dbeafe', text: '#0c4a6e' },
            reports: { bg: '#dcfce7', text: '#14532d' },
            analytics: { bg: '#fef3c7', text: '#78350f' },
            settings: { bg: '#f3e8ff', text: '#581c87' },
            users: { bg: '#fecaca', text: '#7f1d1d' },
            export: { bg: '#e0e7ff', text: '#312e81' },
        };
        return toolColors[tool] || { bg: '#f3f4f6', text: '#374151' };
    };

    const displayActivities = getFilteredAndSortedActivities();

    return (
        <div style={styles.container}>
            <div style={styles.background} />

            <div style={styles.wrapper}>
                <div style={styles.content}>
                    {/* Header */}
                    <div style={styles.header}>
                        <div>
                            <h1 style={styles.title}>Activity History</h1>
                            <p style={styles.subtitle}>
                                View all actions and modifications made in the system
                            </p>
                        </div>
                        <div style={styles.headerStats}>
                            <div style={styles.statCard}>
                                <div style={styles.statNumber}>{activities.length}</div>
                                <div style={styles.statLabel}>Total Activities</div>
                            </div>
                        </div>
                    </div>

                    {/* Filters and Sorting */}
                    <div style={styles.controlsContainer}>
                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Sort by</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                style={styles.select}
                            >
                                <option value="recent">Most Recent</option>
                                <option value="oldest">Oldest</option>
                                <option value="tool">Department/Feature</option>
                            </select>
                        </div>

                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Filter by Department</label>
                            <select
                                value={filterTool}
                                onChange={(e) => setFilterTool(e.target.value)}
                                style={styles.select}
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
                        <div style={styles.loadingContainer}>
                            <div style={styles.spinner} />
                            <p>Loading activity history...</p>
                        </div>
                    )}

                    {/* Activity Table */}
                    {!isLoading && displayActivities.length > 0 && (
                        <div style={styles.tableContainer}>
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.tableHeaderRow}>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                User
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Action
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Department
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Timestamp
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Details
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayActivities.map((activity) => {
                                            const toolColor = getToolColor(activity.tool);
                                            return (
                                                <tr key={activity.id} style={styles.tableRow}>
                                                    <td style={styles.tableCell}>
                                                        <span style={styles.username}>{activity.username}</span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <span style={styles.actionBadge}>{activity.action}</span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <span
                                                            style={{
                                                                ...styles.toolBadge,
                                                                backgroundColor: toolColor.bg,
                                                                color: toolColor.text,
                                                            }}
                                                        >
                                                            {AVAILABLE_TOOLS_FILTER.find((t) => t.id === activity.tool)?.label}
                                                        </span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <div style={styles.timestampColumn}>
                                                            <div style={styles.timeRelative}>{formatDate(activity.timestamp)}</div>
                                                            <div style={styles.timeAbsolute}>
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
                                                    <td style={styles.tableCell}>
                                                        <div style={styles.detailsColumn}>
                                                            <div style={styles.description}>{activity.description}</div>
                                                            {activity.note && (
                                                                <div style={styles.note}>
                                                                    <span style={styles.noteLabel}>Note:</span> {activity.note}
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
                        <div style={styles.emptyState}>
                            <div style={styles.emptyIcon}>📋</div>
                            <h3 style={styles.emptyTitle}>No activities found</h3>
                            <p style={styles.emptyText}>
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

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#f8f7f4',
        position: 'relative' as const,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },

    background: {
        position: 'absolute' as const,
        inset: 0,
        background:
            'radial-gradient(circle at 20% 50%, rgba(79, 172, 254, 0.1) 0%, transparent 50%)',
        pointerEvents: 'none' as const,
    },

    wrapper: {
        position: 'relative' as const,
        zIndex: 1,
        padding: '2rem',
    },

    content: {
        maxWidth: '1400px',
        margin: '0 auto',
    },

    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem',
        gap: '2rem',
        flexWrap: 'wrap' as const,
    },

    title: {
        fontSize: '32px',
        fontWeight: 600,
        margin: '0 0 0.5rem 0',
        color: '#1f2937',
    },

    subtitle: {
        fontSize: '15px',
        color: '#6b7280',
        margin: 0,
    },

    headerStats: {
        display: 'flex',
        gap: '1rem',
    },

    statCard: {
        backgroundColor: '#ffffff',
        padding: '1rem 1.5rem',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        minWidth: '150px',
        textAlign: 'center' as const,
    },

    statNumber: {
        fontSize: '24px',
        fontWeight: 700,
        color: '#4f7cfe',
        margin: '0 0 0.25rem 0',
    },

    statLabel: {
        fontSize: '13px',
        color: '#6b7280',
        margin: 0,
    },

    controlsContainer: {
        display: 'flex',
        gap: '1.5rem',
        marginBottom: '2rem',
        flexWrap: 'wrap' as const,
    },

    filterGroup: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.5rem',
    },

    filterLabel: {
        fontSize: '14px',
        fontWeight: 500,
        color: '#1f2937',
    },

    select: {
        padding: '0.75rem 1rem',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        fontSize: '14px',
        backgroundColor: '#ffffff',
        color: '#1f2937',
        cursor: 'pointer',
        outline: 'none',
        boxSizing: 'border-box' as const,
        transition: 'border-color 0.2s ease',
        minWidth: '180px',
    },

    tableContainer: {
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        overflow: 'hidden',
    },

    tableWrapper: {
        overflowX: 'auto' as const,
    },

    table: {
        width: '100%',
        borderCollapse: 'collapse' as const,
    },

    tableHeaderRow: {
        borderBottom: '2px solid #e5e7eb',
    },

    tableHeader: {
        backgroundColor: '#f9fafb',
        fontWeight: 600,
        textAlign: 'left' as const,
    },

    tableRow: {
        borderBottom: '1px solid #e5e7eb',
        transition: 'background-color 0.2s ease',
    },

    tableCell: {
        padding: '1rem 1.5rem',
        fontSize: '14px',
        color: '#1f2937',
    },

    username: {
        fontWeight: 500,
        color: '#1f2937',
    },

    actionBadge: {
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        backgroundColor: '#dbeafe',
        color: '#0c4a6e',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 500,
    },

    toolBadge: {
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 500,
    },

    timestampColumn: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.25rem',
    },

    timeRelative: {
        fontSize: '14px',
        fontWeight: 500,
        color: '#1f2937',
    },

    timeAbsolute: {
        fontSize: '12px',
        color: '#6b7280',
    },

    detailsColumn: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.5rem',
    },

    description: {
        fontSize: '14px',
        color: '#1f2937',
    },

    note: {
        fontSize: '13px',
        color: '#6b7280',
        backgroundColor: '#f9fafb',
        padding: '0.5rem',
        borderRadius: '6px',
        borderLeft: '3px solid #4f7cfe',
    },

    noteLabel: {
        fontWeight: 500,
        color: '#4f7cfe',
    },

    loadingContainer: {
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4rem 2rem',
        color: '#6b7280',
    },

    spinner: {
        width: '40px',
        height: '40px',
        border: '3px solid #e5e7eb',
        borderTopColor: '#4f7cfe',
        borderRadius: '50%',
        marginBottom: '1rem',
        animation: 'spin 0.6s linear infinite',
    },

    emptyState: {
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '4rem 2rem',
        textAlign: 'center' as const,
        color: '#6b7280',
    },

    emptyIcon: {
        fontSize: '48px',
        marginBottom: '1rem',
    },

    emptyTitle: {
        fontSize: '18px',
        fontWeight: 600,
        color: '#1f2937',
        margin: '0 0 0.5rem 0',
    },

    emptyText: {
        fontSize: '14px',
        color: '#6b7280',
        margin: 0,
    },
};

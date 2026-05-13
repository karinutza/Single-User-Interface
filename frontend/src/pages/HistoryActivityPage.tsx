import { useState, useEffect } from 'react';
import { getAuditLogs } from '../features/auditLogs/api';
import type { AuditLog } from '../features/auditLogs/types';

type SortOption = 'recent' | 'oldest' | 'entityType';

const ENTITY_TYPE_FILTERS = [
    { id: 'all', label: 'All Types' },
    { id: 'Auth', label: 'Auth' },
    { id: 'User', label: 'Users' },
    { id: 'Department', label: 'Departments' },
    { id: 'Category', label: 'Categories' },
    { id: 'Entry', label: 'Entries' },
];

const ENTITY_TYPE_COLORS: Record<string, { bg: string; text: string }> = {
    Auth: { bg: '#dcfce7', text: '#14532d' },
    User: { bg: '#fecaca', text: '#7f1d1d' },
    Department: { bg: '#dbeafe', text: '#0c4a6e' },
    Category: { bg: '#fef3c7', text: '#78350f' },
    Entry: { bg: '#e0e7ff', text: '#312e81' },
};

function getEntityTypeColor(entityType: string) {
    return ENTITY_TYPE_COLORS[entityType] ?? { bg: '#f3f4f6', text: '#374151' };
}

function formatDate(dateStr: string) {
    const date = new Date(dateStr);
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
}

function formatAbsoluteDate(dateStr: string) {
    return new Date(dateStr).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getUserLabel(log: AuditLog): string {
    if (log.userFirstName || log.userLastName) {
        return [log.userFirstName, log.userLastName].filter(Boolean).join(' ');
    }
    return log.userEmail ?? 'System';
}

export default function HistoryActivityPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [sortBy, setSortBy] = useState<SortOption>('recent');
    const [filterEntityType, setFilterEntityType] = useState('all');
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                setIsLoading(true);
                setError('');
                const { data, total: t } = await getAuditLogs({
                    entityType: filterEntityType !== 'all' ? filterEntityType : undefined,
                    limit: 200,
                });
                setLogs(data);
                setTotal(t);
            } catch (err) {
                setError('Failed to load activity history');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, [filterEntityType]);

    const sortedLogs = [...logs].sort((a, b) => {
        if (sortBy === 'recent') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return a.entityType.localeCompare(b.entityType);
    });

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
                        <div style={styles.headerStats}>
                            <div style={styles.statCard}>
                                <div style={styles.statNumber}>{total}</div>
                                <div style={styles.statLabel}>Total Activities</div>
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
                                <option value="entityType">Entity Type</option>
                            </select>
                        </div>

                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Filter by Entity Type</label>
                            <select
                                value={filterEntityType}
                                onChange={(e) => setFilterEntityType(e.target.value)}
                                style={styles.select}
                            >
                                {ENTITY_TYPE_FILTERS.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Error state */}
                    {error && (
                        <div style={styles.errorContainer}>
                            <p style={styles.errorText}>{error}</p>
                        </div>
                    )}

                    {/* Loading State */}
                    {isLoading && (
                        <div className="hap-loading-container">
                            <div className="hap-spinner" />
                            <p>Loading activity history...</p>
                        </div>
                    )}

                    {/* Activity Table */}
                    {!isLoading && !error && sortedLogs.length > 0 && (
                        <div style={styles.tableContainer}>
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.tableHeaderRow}>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>User</th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>Action</th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>Entity</th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>Timestamp</th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sortedLogs.map((log) => {
                                            const entityColor = getEntityTypeColor(log.entityType);
                                            return (
                                                <tr key={log.id} style={styles.tableRow}>
                                                    <td style={styles.tableCell}>
                                                        <span style={styles.username}>{getUserLabel(log)}</span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <span style={styles.actionBadge}>{log.action}</span>
                                                    </td>
                                                    <td className="hap-table-cell">
                                                        {/* Tool badge colours are data-driven, so bg/text stay inline */}
                                                        <span
                                                            className="hap-tool-badge"
                                                            style={{
                                                                ...styles.entityBadge,
                                                                backgroundColor: entityColor.bg,
                                                                color: entityColor.text,
                                                            }}
                                                        >
                                                            {log.entityType}
                                                            {log.entityId !== null ? ` #${log.entityId}` : ''}
                                                        </span>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <div style={styles.timestampColumn}>
                                                            <div style={styles.timeRelative}>{formatDate(log.createdAt)}</div>
                                                            <div style={styles.timeAbsolute}>{formatAbsoluteDate(log.createdAt)}</div>
                                                        </div>
                                                    </td>
                                                    <td style={styles.tableCell}>
                                                        <div style={styles.detailsColumn}>
                                                            {log.details && (
                                                                <div style={styles.detailsText}>{log.details}</div>
                                                            )}
                                                            {log.ipAddress && (
                                                                <div style={styles.ipAddress}>IP: {log.ipAddress}</div>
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
                    {!isLoading && !error && sortedLogs.length === 0 && (
                        <div style={styles.emptyState}>
                            <div style={styles.emptyIcon}>📋</div>
                            <h3 style={styles.emptyTitle}>No activities found</h3>
                            <p style={styles.emptyText}>
                                {filterEntityType !== 'all'
                                    ? 'No activities found for the selected entity type.'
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
        background: 'radial-gradient(circle at 20% 50%, rgba(79, 172, 254, 0.1) 0%, transparent 50%)',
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
    errorContainer: {
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '8px',
        padding: '1rem 1.5rem',
        marginBottom: '1.5rem',
    },
    errorText: {
        color: '#991b1b',
        margin: 0,
        fontSize: '14px',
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
    entityBadge: {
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
        gap: '0.25rem',
    },
    detailsText: {
        fontSize: '13px',
        color: '#374151',
        fontFamily: 'monospace',
        backgroundColor: '#f9fafb',
        padding: '0.25rem 0.5rem',
        borderRadius: '4px',
        maxWidth: '300px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap' as const,
    },
    ipAddress: {
        fontSize: '12px',
        color: '#9ca3af',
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

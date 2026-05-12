import { useState, useEffect } from 'react';
import type { User } from '../features/users/types';

const AVAILABLE_TOOLS = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'reports', label: 'Reports' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' },
    { id: 'users', label: 'User Management' },
    { id: 'export', label: 'Export Data' },
];

interface EditingUser extends User {
    email?: string;
    password?: string;
    tools?: string[];
}

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingUser, setEditingUser] = useState<EditingUser | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        tools: [] as string[],
    });
    const [error, setError] = useState('');

    useEffect(() => {
        const loadUsers = async () => {
            try {
                setIsLoading(true);
                // Mock data for now - replace with actual API call when backend is ready
                const mockUsers: User[] = [
                    {
                        id: '1',
                        username: 'John Doe',
                        role: 'admin',
                        tools: ['dashboard', 'reports', 'analytics', 'users']
                    },
                    {
                        id: '2',
                        username: 'Jane Smith',
                        role: 'user',
                        tools: ['dashboard', 'reports']
                    },
                    {
                        id: '3',
                        username: 'Bob Johnson',
                        role: 'user',
                        tools: ['dashboard']
                    },
                    {
                        id: '4',
                        username: 'Alice Brown',
                        role: 'admin',
                        tools: ['dashboard', 'reports', 'analytics', 'settings', 'users', 'export']
                    },
                ];
                setUsers(mockUsers);
            } catch (err) {
                setError('Failed to load users');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        loadUsers();
    }, []);

    const handleEditClick = (user: User) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            email: user.email || `${user.username.toLowerCase().replace(' ', '.')}@example.com`,
            password: '',
            tools: user.tools || [],
        });
        setShowModal(true);
    };

    const handleSaveUser = () => {
        if (!formData.username.trim() || !formData.email.trim()) {
            setError('Name and email are required');
            return;
        }

        // TODO: Call API to update user
        console.log('Saving user:', editingUser?.id, formData);
        setShowModal(false);
        setEditingUser(null);
        setError('');
    };

    const handleToolToggle = (toolId: string) => {
        setFormData((prev) => ({
            ...prev,
            tools: prev.tools.includes(toolId)
                ? prev.tools.filter((t) => t !== toolId)
                : [...prev.tools, toolId],
        }));
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingUser(null);
        setError('');
    };

    return (
        <div style={styles.container}>
            <div style={styles.background} />

            <div style={styles.wrapper}>
                <div style={styles.content}>
                    {/* Header */}
                    <div style={styles.header}>
                        <div>
                            <h1 style={styles.title}>User Management</h1>
                            <p style={styles.subtitle}>
                                Manage user accounts and permissions
                            </p>
                        </div>
                        <div style={styles.headerStats}>
                            <div style={styles.statCard}>
                                <div style={styles.statNumber}>{users.length}</div>
                                <div style={styles.statLabel}>Total Users</div>
                            </div>
                            <div style={styles.statCard}>
                                <div style={styles.statNumber}>
                                    {users.filter((u) => u.role === 'admin').length}
                                </div>
                                <div style={styles.statLabel}>Admins</div>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <div style={styles.loadingContainer}>
                            <div style={styles.spinner} />
                            <p>Loading users...</p>
                        </div>
                    )}

                    {/* Users Table */}
                    {!isLoading && users.length > 0 && (
                        <div style={styles.tableContainer}>
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.tableHeaderRow}>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Name
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Email
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Role
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Tools
                                            </th>
                                            <th style={{ ...styles.tableCell, ...styles.tableHeader }}>
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id} style={styles.tableRow}>
                                                <td style={styles.tableCell}>{user.username}</td>
                                                <td style={styles.tableCell}>
                                                    {user.username.toLowerCase().replace(' ', '.')}
                                                    @example.com
                                                </td>
                                                <td style={styles.tableCell}>
                                                    <span
                                                        style={{
                                                            ...styles.badge,
                                                            ...(user.role === 'admin'
                                                                ? styles.badgeAdmin
                                                                : styles.badgeUser),
                                                        }}
                                                    >
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td style={styles.tableCell}>
                                                    <div style={styles.toolsBadgesContainer}>
                                                        {user.tools && user.tools.length > 0 ? (
                                                            user.tools.slice(0, 3).map((tool) => {
                                                                const toolLabel = AVAILABLE_TOOLS.find(t => t.id === tool)?.label || tool;
                                                                return (
                                                                    <span key={tool} style={styles.toolBadge}>
                                                                        {toolLabel}
                                                                    </span>
                                                                );
                                                            })
                                                        ) : null}
                                                        {user.tools && user.tools.length > 3 && (
                                                            <span style={styles.toolBadgeMore}>
                                                                +{user.tools.length - 3}
                                                            </span>
                                                        )}
                                                        {!user.tools || user.tools.length === 0 && (
                                                            <span style={styles.toolsNone}>No tools assigned</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td style={styles.tableCell}>
                                                    <button
                                                        onClick={() => handleEditClick(user)}
                                                        style={styles.editButton}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!isLoading && users.length === 0 && (
                        <div style={styles.emptyState}>
                            <div style={styles.emptyIcon}>👥</div>
                            <h3 style={styles.emptyTitle}>No users found</h3>
                            <p style={styles.emptyText}>
                                There are no users in the system yet.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {showModal && (
                <div style={styles.modalOverlay} onClick={handleCloseModal}>
                    <div
                        style={styles.modal}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Edit User</h2>
                            <button
                                onClick={handleCloseModal}
                                style={styles.closeButton}
                            >
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div style={styles.errorMessage}>
                                <span style={styles.errorIcon}>⚠</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <div style={styles.modalContent}>
                            {/* Form Fields */}
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Name</label>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) =>
                                        setFormData({ ...formData, username: e.target.value })
                                    }
                                    style={styles.input}
                                    placeholder="Enter user name"
                                />
                            </div>

                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    style={styles.input}
                                    placeholder="Enter email address"
                                />
                            </div>

                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Password (leave empty to keep unchanged)</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                    style={styles.input}
                                    placeholder="••••••••"
                                />
                            </div>

                            {/* Tools/Features Access */}
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Tools & Features Access</label>
                                <div style={styles.toolsGrid}>
                                    {AVAILABLE_TOOLS.map((tool) => (
                                        <label
                                            key={tool.id}
                                            style={styles.toolCheckbox}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.tools.includes(tool.id)}
                                                onChange={() => handleToolToggle(tool.id)}
                                                style={styles.checkboxInput}
                                            />
                                            <span style={styles.checkboxLabel}>{tool.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Role Info */}
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Role</label>
                                <div style={styles.roleInfo}>
                                    <span style={styles.roleValue}>{editingUser?.role || 'user'}</span>
                                    <span style={styles.roleHelper}>
                                        {editingUser?.role === 'admin'
                                            ? 'This user has admin privileges'
                                            : 'This user has standard privileges'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div style={styles.modalFooter}>
                            <button
                                onClick={handleCloseModal}
                                style={styles.cancelButton}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveUser}
                                style={styles.saveButton}
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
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
        maxWidth: '1200px',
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
        ':hover': {
            backgroundColor: '#f9fafb',
        },
    },

    tableCell: {
        padding: '1rem 1.5rem',
        fontSize: '14px',
        color: '#1f2937',
    },

    badge: {
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 500,
    },

    badgeAdmin: {
        backgroundColor: '#dbeafe',
        color: '#0c4a6e',
    },

    badgeUser: {
        backgroundColor: '#e0e7ff',
        color: '#312e81',
    },

    toolsCount: {
        color: '#6b7280',
        fontSize: '13px',
    },

    toolsBadgesContainer: {
        display: 'flex',
        gap: '0.5rem',
        flexWrap: 'wrap' as const,
        alignItems: 'center',
    },

    toolBadge: {
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        backgroundColor: '#dbeafe',
        color: '#0c4a6e',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 500,
        whiteSpace: 'nowrap' as const,
    },

    toolBadgeMore: {
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        backgroundColor: '#f3f4f6',
        color: '#6b7280',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 500,
    },

    toolsNone: {
        color: '#9ca3af',
        fontSize: '13px',
        fontStyle: 'italic' as const,
    },

    editButton: {
        padding: '0.5rem 1rem',
        backgroundColor: '#4f7cfe',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontSize: '13px',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
        ':hover': {
            backgroundColor: '#3d5fd1',
        },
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

    // Modal styles
    modalOverlay: {
        position: 'fixed' as const,
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '2rem',
    },

    modal: {
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'auto',
    },

    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.5rem',
        borderBottom: '1px solid #e5e7eb',
    },

    modalTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#1f2937',
        margin: 0,
    },

    closeButton: {
        background: 'none',
        border: 'none',
        fontSize: '24px',
        cursor: 'pointer',
        color: '#6b7280',
        transition: 'color 0.2s ease',
    },

    modalContent: {
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '1.5rem',
    },

    modalFooter: {
        display: 'flex',
        gap: '1rem',
        padding: '1.5rem',
        borderTop: '1px solid #e5e7eb',
        justifyContent: 'flex-end',
    },

    fieldGroup: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.5rem',
    },

    label: {
        fontSize: '14px',
        fontWeight: 500,
        color: '#1f2937',
    },

    input: {
        padding: '0.75rem',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        fontSize: '14px',
        backgroundColor: '#ffffff',
        outline: 'none',
        boxSizing: 'border-box' as const,
        transition: 'border-color 0.2s ease',
        ':focus': {
            borderColor: '#4f7cfe',
        },
    },

    toolsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '0.75rem',
    },

    toolCheckbox: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.75rem',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        backgroundColor: '#ffffff',
    },

    checkboxInput: {
        width: '18px',
        height: '18px',
        cursor: 'pointer',
        accentColor: '#4f7cfe',
    },

    checkboxLabel: {
        fontSize: '14px',
        color: '#1f2937',
        cursor: 'pointer',
    },

    roleInfo: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.25rem',
        padding: '0.75rem',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
    },

    roleValue: {
        fontSize: '14px',
        fontWeight: 500,
        color: '#1f2937',
        textTransform: 'capitalize' as const,
    },

    roleHelper: {
        fontSize: '12px',
        color: '#6b7280',
    },

    cancelButton: {
        padding: '0.75rem 1.5rem',
        backgroundColor: '#f3f4f6',
        color: '#1f2937',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
    },

    saveButton: {
        padding: '0.75rem 1.5rem',
        backgroundColor: '#4f7cfe',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
    },

    errorMessage: {
        display: 'flex',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        backgroundColor: '#fee2e2',
        borderRadius: '8px',
        fontSize: '13px',
        color: '#991b1b',
        margin: '0 1.5rem',
        marginTop: '0.5rem',
    },

    errorIcon: {
        fontSize: '16px',
    },
};

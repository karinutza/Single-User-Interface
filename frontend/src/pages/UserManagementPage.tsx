import { useState, useEffect } from 'react';
import './UserManagementPage.css';
import type { User } from '../features/users/types';

interface EditingUser extends User {
    email?: string;
    password?: string;
    phone?: string;
    department?: string;
    description?: string;
    phone?: string;
    department?: string;
    description?: string;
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
        phone: '',
        department: '',
        description: '',
        phone: '',
        department: '',
        description: '',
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
                        phone: '555-0101',
                        department: 'Engineering',
                        description: 'Lead engineer and system administrator',
                    },
                    {
                        id: '2',
                        username: 'Jane Smith',
                        role: 'user',
                        phone: '555-0102',
                        department: 'Marketing',
                        description: 'Senior marketing strategist',
                    },
                    {
                        id: '3',
                        username: 'Bob Johnson',
                        role: 'user',
                        phone: '555-0103',
                        department: 'Sales',
                        description: '',
                    },
                    {
                        id: '4',
                        username: 'Alice Brown',
                        role: 'admin',
                        phone: '555-0104',
                        department: 'Operations',
                        description: 'Operations director',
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
            phone: user.phone || '',
            department: user.department || '',
            description: user.description || '',
            phone: user.phone || '',
            department: user.department || '',
            description: user.description || '',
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

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingUser(null);
        setError('');
    };

    return (
        <div className="ump-container">
            <div className="ump-background" />

            <div className="ump-wrapper">
                <div className="ump-content">
                    {/* Header */}
                    <div className="ump-header">
                        <div>
                            <h1 className="ump-title">User Management</h1>
                            <p className="ump-subtitle">Manage user accounts and permissions</p>
                        </div>
                        <div className="ump-header-stats">
                            <div className="ump-stat-card">
                                <div className="ump-stat-number">{users.length}</div>
                                <div className="ump-stat-label">Total Users</div>
                            </div>
                            <div className="ump-stat-card">
                                <div className="ump-stat-number">
                                    {users.filter((u) => u.role === 'admin').length}
                                </div>
                                <div className="ump-stat-label">Admins</div>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="ump-loading-container">
                            <div className="ump-spinner" />
                            <p>Loading users...</p>
                        </div>
                    )}

                    {/* Users Table */}
                    {!isLoading && users.length > 0 && (
                        <div className="ump-table-container">
                            <div className="ump-table-wrapper">
                                <table className="ump-table">
                                    <thead>
                                        <tr className="ump-table-header-row">
                                            <th className="ump-table-cell ump-table-header">Name</th>
                                            <th className="ump-table-cell ump-table-header">Email</th>
                                            <th className="ump-table-cell ump-table-header">Phone</th>
                                            <th className="ump-table-cell ump-table-header">Department</th>
                                            <th className="ump-table-cell ump-table-header">Role & Bio</th>
                                            <th className="ump-table-cell ump-table-header">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id} className="ump-table-row">
                                                <td className="ump-table-cell">{user.username}</td>
                                                <td className="ump-table-cell">
                                                    {user.username.toLowerCase().replace(' ', '.')}@example.com
                                                </td>
                                                <td className="ump-table-cell">{user.phone || '-'}</td>
                                                <td className="ump-table-cell">{user.department || '-'}</td>
                                                <td className="ump-table-cell">
                                                    <div className="ump-role-with-bio">
                                                        <span
                                                            className={`ump-badge ${
                                                                user.role === 'admin'
                                                                    ? 'ump-badge--admin'
                                                                    : 'ump-badge--user'
                                                            }`}
                                                        >
                                                            {user.role}
                                                        </span>
                                                        {user.description ? (
                                                            <span className="ump-description-text">
                                                                {user.description}
                                                            </span>
                                                        ) : (
                                                            <span className="ump-description-empty">
                                                                No bio set
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="ump-table-cell">
                                                    <button
                                                        onClick={() => handleEditClick(user)}
                                                        className="ump-edit-button"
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
                        <div className="ump-empty-state">
                            <div className="ump-empty-icon">👥</div>
                            <h3 className="ump-empty-title">No users found</h3>
                            <p className="ump-empty-text">There are no users in the system yet.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {showModal && (
                <div className="ump-modal-overlay" onClick={handleCloseModal}>
                    <div className="ump-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ump-modal-header">
                            <h2 className="ump-modal-title">Edit User</h2>
                            <button onClick={handleCloseModal} className="ump-close-button">
                                ✕
                            </button>
                        </div>

                        {error && (
                            <div className="ump-error-message">
                                <span className="ump-error-icon">⚠</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="ump-modal-content">
                            <div className="ump-field-group">
                                <label className="ump-label">Name</label>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="ump-input"
                                    placeholder="Enter user name"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="ump-input"
                                    placeholder="Enter email address"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Password (leave empty to keep unchanged)</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="ump-input"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Phone</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="ump-input"
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Department/Team</label>
                                <input
                                    type="text"
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    className="ump-input"
                                    placeholder="Enter department or team"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Description/Bio (optional)</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="ump-input ump-textarea"
                                    placeholder="Enter a short bio or description"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Role</label>
                                <div className="ump-role-info">
                                    <span className="ump-role-value">{editingUser?.role || 'user'}</span>
                                    <span className="ump-role-helper">
                                        {editingUser?.role === 'admin'
                                            ? 'This user has admin privileges'
                                            : 'This user has standard privileges'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="ump-modal-footer">
                            <button onClick={handleCloseModal} className="ump-cancel-button">
                                Cancel
                            </button>
                            <button onClick={handleSaveUser} className="ump-save-button">
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
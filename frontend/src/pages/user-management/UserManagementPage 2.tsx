import { useState, useEffect } from 'react';
import './UserManagementPage.css';
import type { User } from '../../features/users/types';
import { getUsers, updateUser } from '../../features/users/api';

interface UserFormData {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    bio: string;
}

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState<UserFormData>({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        bio: '',
    });
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsLoading(true);
        getUsers()
            .then(setUsers)
            .catch(() => setError('Failed to load users'))
            .finally(() => setIsLoading(false));
    }, []);

    const handleEditClick = (user: User) => {
        setEditingUser(user);
        setFormData({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber ?? '',
            bio: user.bio ?? '',
        });
        setError('');
        setShowModal(true);
    };

    const handleSaveUser = async () => {
        if (!formData.firstName.trim() || !formData.email.trim()) {
            setError('First name and email are required');
            return;
        }
        if (!editingUser) return;

        try {
            setIsSaving(true);
            const updated = await updateUser(editingUser.id, {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phoneNumber: formData.phoneNumber || undefined,
                bio: formData.bio || undefined,
            });
            setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
            setShowModal(false);
            setEditingUser(null);
            setError('');
        } catch {
            setError('Failed to save changes');
        } finally {
            setIsSaving(false);
        }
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

                    {/* Error State */}
                    {!isLoading && error && !showModal && (
                        <div className="ump-error-message">
                            <span className="ump-error-icon">⚠</span>
                            <span>{error}</span>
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
                                            <th className="ump-table-cell ump-table-header">Role & Bio</th>
                                            <th className="ump-table-cell ump-table-header">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id} className="ump-table-row">
                                                <td className="ump-table-cell">
                                                    {user.firstName} {user.lastName}
                                                </td>
                                                <td className="ump-table-cell">{user.email}</td>
                                                <td className="ump-table-cell">{user.phoneNumber || '-'}</td>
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
                                                        {user.bio ? (
                                                            <span className="ump-description-text">
                                                                {user.bio}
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
                    {!isLoading && users.length === 0 && !error && (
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
                                <label className="ump-label">First Name</label>
                                <input
                                    type="text"
                                    value={formData.firstName}
                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                    className="ump-input"
                                    placeholder="First name"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Last Name</label>
                                <input
                                    type="text"
                                    value={formData.lastName}
                                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                    className="ump-input"
                                    placeholder="Last name"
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
                                <label className="ump-label">Phone</label>
                                <input
                                    type="tel"
                                    value={formData.phoneNumber}
                                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                    className="ump-input"
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Bio (optional)</label>
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="ump-input ump-textarea"
                                    placeholder="Enter a short bio"
                                />
                            </div>

                            <div className="ump-field-group">
                                <label className="ump-label">Role</label>
                                <div className="ump-role-info">
                                    <span className="ump-role-value">{editingUser?.role ?? 'user'}</span>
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
                            <button onClick={handleSaveUser} className="ump-save-button" disabled={isSaving}>
                                {isSaving ? 'Saving…' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
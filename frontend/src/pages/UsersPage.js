import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const UsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const r = await api.get('/auth/users');
      setUsers(r.data.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/auth/users/${deleteId}`);
    setDeleteId(null);
    setFeedback('User deleted successfully.');
    setTimeout(() => setFeedback(''), 3000);
    fetchUsers();
  };

  return (
    <div className="page">
      {feedback && <div className="alert alert-success">✓ {feedback}</div>}

      <div className="card">
        <div className="card-header">
          <span className="card-title">
            Users {users.length > 0 && <span style={{ color: 'var(--text3)', fontWeight: 400, fontSize: 13 }}>({users.length} total)</span>}
          </span>
          <span className="badge badge-admin">Admin View</span>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: 'center' }}><span className="spinner" style={{ borderTopColor: 'var(--accent)', width: 24, height: 24 }} /></div>
        ) : (
          <table className="task-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="user-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{u.name?.[0]?.toUpperCase()}</div>
                      <span className="task-title">{u.name} {u.id === currentUser?.id && <span style={{ color: 'var(--text3)', fontSize: 12 }}>(you)</span>}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{u.email}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text3)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    {u.id !== currentUser?.id ? (
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(u.id)}>Delete</button>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text3)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Confirm Delete User</span>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text2)' }}>
                Are you sure you want to delete this user? All their data will be removed permanently.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} style={{ width: 'auto' }}>Delete User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;

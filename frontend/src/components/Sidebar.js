import React from 'react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ page, setPage }) => {
  const { user, logout, isAdmin } = useAuth();
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '◈' },
    { id: 'tasks', label: 'My Tasks', icon: '◉' },
    ...(isAdmin ? [{ id: 'users', label: 'Users', icon: '◎' }] : []),
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-brand">PT / API</div>
        <div className="sidebar-brand-name">Task Manager</div>
      </div>
      <div className="nav-section">Navigation</div>
      {navItems.map(item => (
        <div key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}>
          <span style={{ fontSize: 16 }}>{item.icon}</span>
          {item.label}
        </div>
      ))}
      <div className="nav-section" style={{ marginTop: 16 }}>Resources</div>
      <a className="nav-item" href="http://localhost:5000/api-docs" target="_blank" rel="noreferrer">
        <span style={{ fontSize: 16 }}>◷</span>API Docs
      </a>
      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={logout} title="Sign out" style={{ marginLeft: 'auto', flexShrink: 0 }}>⇥</button>
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;

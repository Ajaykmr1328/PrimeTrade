import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DashboardPage = ({ setPage }) => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks/stats').then(r => setStats(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: 'Total Tasks', value: stats.total, sub: 'across all statuses', accent: 'var(--accent)' },
    { label: 'To Do', value: stats.byStatus.todo, sub: 'not started yet', accent: 'var(--text3)' },
    { label: 'In Progress', value: stats.byStatus.in_progress, sub: 'currently active', accent: 'var(--yellow)' },
    { label: 'Completed', value: stats.byStatus.done, sub: 'finished tasks', accent: 'var(--green)' },
    { label: 'High Priority', value: stats.byPriority.high, sub: 'need urgent attention', accent: 'var(--red)' },
  ] : [];

  return (
    <div className="page">
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p style={{ color: 'var(--text3)', fontSize: 14 }}>
          Here's what's happening with your tasks today.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" style={{ borderTopColor: 'var(--accent)' }} /></div>
      ) : (
        <div className="stats-grid">
          {statCards.map(c => (
            <div className="stat-card" key={c.label} style={{ '--card-accent': c.accent }}>
              <div className="stat-label">{c.label}</div>
              <div className="stat-value">{c.value}</div>
              <div className="stat-sub">{c.sub}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Quick Actions</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setPage('tasks')}>
              + Create New Task
            </button>
            <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => setPage('tasks')}>
              View All Tasks →
            </button>
            {isAdmin && (
              <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => setPage('users')}>
                Manage Users →
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Priority Breakdown</span></div>
          <div className="card-body">
            {stats && [
              { label: 'High', val: stats.byPriority.high, color: 'var(--red)', pct: stats.total ? Math.round(stats.byPriority.high / stats.total * 100) : 0 },
              { label: 'Medium', val: stats.byPriority.medium, color: 'var(--yellow)', pct: stats.total ? Math.round(stats.byPriority.medium / stats.total * 100) : 0 },
              { label: 'Low', val: stats.byPriority.low, color: 'var(--green)', pct: stats.total ? Math.round(stats.byPriority.low / stats.total * 100) : 0 },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text2)' }}>{item.label}</span>
                  <span style={{ color: 'var(--text3)' }}>{item.val} tasks ({item.pct}%)</span>
                </div>
                <div style={{ height: 4, background: 'var(--bg3)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${item.pct}%`, background: item.color, borderRadius: 2, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header"><span className="card-title">System Info</span></div>
        <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { label: 'API Version', value: 'v1.0.0' },
            { label: 'Auth Method', value: 'JWT Bearer' },
            { label: 'Your Role', value: user?.role?.toUpperCase() },
            { label: 'API Docs', value: <a href="http://localhost:5000/api-docs" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', fontSize: 13 }}>Open Swagger →</a> },
          ].map(item => (
            <div key={item.label}>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500 }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

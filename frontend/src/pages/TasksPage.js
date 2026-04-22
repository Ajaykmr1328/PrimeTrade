import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import TaskModal from '../components/TaskModal';

const TasksPage = () => {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | {} | task object
  const [deleteId, setDeleteId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const fetchTasks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) });
      const r = await api.get(`/tasks?${params}`);
      setTasks(r.data.data.tasks);
      setPagination(r.data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(1); }, [fetchTasks]);

  const handleSave = async (form) => {
    if (modal?.id) {
      await api.put(`/tasks/${modal.id}`, form);
      showFeedback('Task updated successfully.');
    } else {
      await api.post('/tasks', form);
      showFeedback('Task created successfully.');
    }
    fetchTasks(pagination.page);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/tasks/${deleteId}`);
    setDeleteId(null);
    showFeedback('Task deleted.');
    fetchTasks(pagination.page);
  };

  const showFeedback = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(''), 3000); };

  const statusLabel = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

  return (
    <div className="page">
      {feedback && <div className="alert alert-success">✓ {feedback}</div>}

      <div className="card">
        <div className="card-header">
          <span className="card-title">
            Tasks {pagination.total > 0 && <span style={{ color: 'var(--text3)', fontWeight: 400, fontSize: 13 }}>({pagination.total} total)</span>}
          </span>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="filters">
              <select className="filter-select" value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))}>
                <option value="">All Status</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
              <select className="filter-select" value={filters.priority} onChange={e => setFilters(p => ({ ...p, priority: e.target.value }))}>
                <option value="">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: 'auto', padding: '9px 18px' }} onClick={() => setModal({})}>
              + New Task
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: 'center' }}><span className="spinner" style={{ borderTopColor: 'var(--accent)', width: 24, height: 24 }} /></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◎</div>
            <div className="empty-text">No tasks found</div>
            <div className="empty-sub">Create your first task to get started</div>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className="task-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id}>
                    <td>
                      <div className="task-title">{task.title}</div>
                      {task.description && <div className="task-desc">{task.description.slice(0, 60)}{task.description.length > 60 ? '…' : ''}</div>}
                    </td>
                    <td><span className={`badge badge-${task.status}`}>{statusLabel[task.status]}</span></td>
                    <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                    <td style={{ color: 'var(--text3)', fontSize: 13 }}>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                    </td>
                    {isAdmin && <td style={{ fontSize: 13 }}>{task.createdBy}</td>}
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(task)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(task.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <div className="mobile-tasks" style={{ padding: 12 }}>
              {tasks.map(task => (
                <div className="mobile-task-card" key={task.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div className="task-title" style={{ flex: 1, marginRight: 8 }}>{task.title}</div>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>
                  {task.description && <div className="task-desc" style={{ marginBottom: 8 }}>{task.description.slice(0, 80)}</div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={`badge badge-${task.status}`}>{statusLabel[task.status]}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(task)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(task.id)}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <span className="page-info">Page {pagination.page} of {pagination.pages} ({pagination.total} tasks)</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost btn-sm" disabled={pagination.page <= 1} onClick={() => fetchTasks(pagination.page - 1)}>← Prev</button>
                  <button className="btn btn-ghost btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => fetchTasks(pagination.page + 1)}>Next →</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Task modal */}
      {modal !== null && (
        <TaskModal task={modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Confirm Delete</span>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text2)' }}>Are you sure you want to delete this task? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} style={{ width: 'auto' }}>Delete Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksPage;

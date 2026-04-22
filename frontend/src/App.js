import React, { useState } from 'react';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import UsersPage from './pages/UsersPage';
import Sidebar from './components/Sidebar';

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', sub: 'Overview of your workspace' },
  tasks: { title: 'Tasks', sub: 'Create, manage and track your tasks' },
  users: { title: 'User Management', sub: 'Admin: manage all registered users' },
};

const AppInner = () => {
  const { user } = useAuth();
  const [authPage, setAuthPage] = useState('login');
  const [page, setPage] = useState('dashboard');

  if (!user) {
    return authPage === 'login'
      ? <LoginPage onSwitch={() => setAuthPage('register')} />
      : <RegisterPage onSwitch={() => setAuthPage('login')} />;
  }

  const meta = PAGE_TITLES[page] || PAGE_TITLES.dashboard;

  return (
    <div className="dashboard">
      <Sidebar page={page} setPage={setPage} />
      <div className="main">
        <div className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">{meta.sub}</div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        </div>
        {page === 'dashboard' && <DashboardPage setPage={setPage} />}
        {page === 'tasks' && <TasksPage />}
        {page === 'users' && <UsersPage />}
      </div>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <AppInner />
  </AuthProvider>
);

export default App;

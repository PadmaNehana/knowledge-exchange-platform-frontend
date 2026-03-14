import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';

function AdminDashboard() {
  const { isAdmin, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ users: 0, questions: 0, answers: 0, tags: 0 });
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!isLoggedIn || !isAdmin) {
      navigate('/');
      return;
    }
    fetchAll();
  }, [isAdmin, isLoggedIn, navigate]);

  async function fetchAll() {
    setLoading(true);
    try {
      const [usersRes, questionsRes, tagsRes] = await Promise.all([
        api.get('/users'),
        api.get('/questions?page=0&size=50'),
        api.get('/tags'),
      ]);
      const userList = usersRes.data || [];
      const questionContent = questionsRes.data.content || [];
      const tagList = tagsRes.data || [];

      setUsers(userList);
      setQuestions(questionContent);
      setStats({
        users: userList.length,
        questions: questionsRes.data.totalElements || questionContent.length,
        answers: 0,
        tags: tagList.length,
      });
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteUser(userId) {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await api.delete(`/users/${userId}`);
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Could not delete user');
    }
  }

  async function handleDeleteQuestion(questionId) {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${questionId}`);
      setQuestions(prev => prev.filter(q => q.id !== questionId));
      toast.success('Question deleted');
    } catch {
      toast.error('Could not delete question');
    }
  }

  if (loading) return (
    <div className="main-content">
      <div className="page-body">
        <div className="spinner-wrap"><div className="spinner" /></div>
      </div>
    </div>
  );

  return (
    <div className="main-content">
      <div className="page-body">
        <div className="page-header">
          <h1>⚙️ Admin Dashboard</h1>
        </div>

        {/* Stats */}
        <div className="admin-grid">
          {[
            { label: 'Total Users', value: stats.users, icon: '👤' },
            { label: 'Total Questions', value: stats.questions, icon: '❓' },
            { label: 'Total Tags', value: stats.tags, icon: '🏷️' },
          ].map(s => (
            <div key={s.label} className="admin-stat-card">
              <div style={{ fontSize: 28, marginBottom: 4 }}>{s.icon}</div>
              <div className="admin-stat-value">{s.value}</div>
              <div className="admin-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['overview', 'users', 'questions'].map(tab => (
            <button
              key={tab}
              className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab(tab)}
              style={{ textTransform: 'capitalize' }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Users Table */}
        {(activeTab === 'overview' || activeTab === 'users') && (
          <div className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '1rem', marginBottom: 14 }}>Recent Users</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Reputation</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, activeTab === 'overview' ? 5 : users.length).map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td><strong>{u.username}</strong></td>
                      <td>{u.email}</td>
                      <td>
                        <span style={{
                          background: u.role === 'ROLE_ADMIN' ? '#fff3e0' : 'var(--tag-bg)',
                          color: u.role === 'ROLE_ADMIN' ? '#e65100' : 'var(--tag-color)',
                          padding: '2px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                        }}>
                          {u.role === 'ROLE_ADMIN' ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td>{u.reputation ?? 0}</td>
                      <td>{timeAgo(u.createdAt)}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteUser(u.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Questions Table */}
        {(activeTab === 'overview' || activeTab === 'questions') && (
          <div className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: 14 }}>Recent Questions</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Votes</th>
                    <th>Answers</th>
                    <th>Posted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.slice(0, activeTab === 'overview' ? 5 : questions.length).map(q => (
                    <tr key={q.id}>
                      <td>{q.id}</td>
                      <td style={{ maxWidth: 260 }}>
                        <a href={`/questions/${q.id}`} style={{ fontWeight: 500 }}>
                          {q.title.length > 60 ? q.title.slice(0, 60) + '…' : q.title}
                        </a>
                      </td>
                      <td>{q.authorUsername}</td>
                      <td>{q.voteCount ?? 0}</td>
                      <td>{q.answerCount ?? 0}</td>
                      <td>{timeAgo(q.createdAt)}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteQuestion(q.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import QuestionCard from '../components/QuestionCard';
import api from '../services/api';
import questionService from '../services/questionService';
import { useAuth } from '../context/AuthContext';
import { getInitials, timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';

function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser, isLoggedIn } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      setLoading(true);
      try {
        const userRes = await api.get(`/users/username/${username}`);
        setProfileUser(userRes.data);
        setBio(userRes.data.bio || '');
        const qData = await questionService.getByUser(userRes.data.id);
        setQuestions(qData.content || []);
      } catch {
        setProfileUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [username]);

  async function handleSaveBio() {
    setSaving(true);
    try {
      const res = await api.put(`/users/${profileUser.id}`, { bio });
      setProfileUser(res.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="main-content">
      <div className="page-body">
        <div className="spinner-wrap"><div className="spinner" /></div>
      </div>
    </div>
  );

  if (!profileUser) return (
    <div className="main-content">
      <div className="page-body">
        <div className="alert alert-error">User not found.</div>
      </div>
    </div>
  );

  const isOwnProfile = isLoggedIn && currentUser?.username === username;

  return (
    <div className="main-content">
      <div className="page-body">

        {/* Profile Header */}
        <div className="profile-header">
          <div className="avatar">{getInitials(profileUser.username)}</div>
          <div className="profile-info" style={{ flex: 1 }}>
            <h2>{profileUser.username}</h2>

            {!editing ? (
              <>
                <p className="bio">{profileUser.bio || 'No bio yet.'}</p>
                {isOwnProfile && (
                  <button
                    className="btn btn-outline btn-sm mt-1"
                    onClick={() => setEditing(true)}
                  >
                    Edit Bio
                  </button>
                )}
              </>
            ) : (
              <div style={{ marginTop: 8 }}>
                <input
                  className="form-input"
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  maxLength={500}
                  placeholder="Write something about yourself…"
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={handleSaveBio} disabled={saving}>
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(false); setBio(profileUser.bio || ''); }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="profile-stats">
              <div className="stat-box">
                <strong>{profileUser.reputation ?? 0}</strong>
                <span>Reputation</span>
              </div>
              <div className="stat-box">
                <strong>{questions.length}</strong>
                <span>Questions</span>
              </div>
              <div className="stat-box">
                <strong>{profileUser.role === 'ROLE_ADMIN' ? '⭐ Admin' : 'Member'}</strong>
                <span>Role</span>
              </div>
            </div>

            <p style={{ fontSize: 12, color: '#6a737c', marginTop: 8 }}>
              Member since {timeAgo(profileUser.createdAt)}
            </p>
          </div>
        </div>

        {/* Questions */}
        <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>
          Questions by {profileUser.username}
        </h2>
        {questions.length === 0 ? (
          <div className="card text-center" style={{ padding: 28, color: '#6a737c' }}>
            No questions posted yet.
          </div>
        ) : (
          questions.map(q => <QuestionCard key={q.id} question={q} />)
        )}
      </div>

      <aside className="sidebar">
        <div className="card">
          <h3 style={{ marginBottom: 10, fontSize: 15 }}>Profile Stats</h3>
          <div style={{ fontSize: 14, lineHeight: 2, color: '#6a737c' }}>
            <div>🏆 Reputation: <strong style={{ color: 'var(--text)' }}>{profileUser.reputation ?? 0}</strong></div>
            <div>❓ Questions: <strong style={{ color: 'var(--text)' }}>{questions.length}</strong></div>
            <div>📧 Email: <strong style={{ color: 'var(--text)' }}>{profileUser.email}</strong></div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default ProfilePage;

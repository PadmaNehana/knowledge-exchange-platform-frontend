import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/helpers';
import commentService from '../services/commentService';
import toast from 'react-hot-toast';

function CommentBox({ fetchComments, addComment }) {
  const { isLoggedIn, user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments()
      .then(setComments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [fetchComments]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const created = await addComment({ body: text.trim() });
      setComments(prev => [...prev, created]);
      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post comment');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    try {
      await commentService.delete(id);
      setComments(prev => prev.filter(c => c.id !== id));
    } catch {
      toast.error('Could not delete comment');
    }
  }

  if (loading) return <p className="text-muted" style={{ fontSize: 13 }}>Loading comments…</p>;

  return (
    <div className="comment-list">
      {comments.map(c => (
        <div key={c.id} className="comment-item">
          <span>
            <Link to={`/profile/${c.authorUsername}`}><strong>{c.authorUsername}</strong></Link>
            {' '}&mdash; {c.body}{' '}
            <span style={{ fontSize: 11, color: '#999' }}>{timeAgo(c.createdAt)}</span>
          </span>
          {isLoggedIn && user?.username === c.authorUsername && (
            <button
              onClick={() => handleDelete(c.id)}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#c9302c', cursor: 'pointer', fontSize: 12 }}
            >
              ✕
            </button>
          )}
        </div>
      ))}

      {isLoggedIn && (
        <form className="comment-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Add a comment…"
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={600}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={submitting || !text.trim()}
          >
            {submitting ? '…' : 'Post'}
          </button>
        </form>
      )}
    </div>
  );
}

export default CommentBox;

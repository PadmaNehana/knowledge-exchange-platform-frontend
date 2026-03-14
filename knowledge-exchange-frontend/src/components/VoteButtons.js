import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function VoteButtons({ count, onUpvote, onDownvote, vertical = true }) {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [voteCount, setVoteCount] = useState(count || 0);
  const [busy, setBusy] = useState(false);

  async function handleVote(fn) {
    if (!isLoggedIn) { navigate('/login'); return; }
    if (busy) return;
    setBusy(true);
    try {
      const result = await fn();
      setVoteCount(result.voteCount);
      toast.success(result.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not register vote');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="vote-buttons" style={{ flexDirection: vertical ? 'column' : 'row' }}>
      <button
        className="vote-btn"
        onClick={() => handleVote(onUpvote)}
        title="Upvote"
        disabled={busy}
      >
        ▲
      </button>
      <span className="vote-count">{voteCount}</span>
      <button
        className="vote-btn"
        onClick={() => handleVote(onDownvote)}
        title="Downvote"
        disabled={busy}
      >
        ▼
      </button>
    </div>
  );
}

export default VoteButtons;

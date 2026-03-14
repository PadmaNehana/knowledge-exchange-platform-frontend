import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import VoteButtons from './VoteButtons';
import CommentBox from './CommentBox';
import answerService from '../services/answerService';
import commentService from '../services/commentService';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';

function AnswerCard({ answer, questionAuthorUsername, onAccepted }) {
  const { user, isLoggedIn } = useAuth();
  const [showComments, setShowComments] = useState(false);

  const isOwner = isLoggedIn && user?.username === answer.authorUsername;
  const isQuestionOwner = isLoggedIn && user?.username === questionAuthorUsername;

  async function handleAccept() {
    try {
      const updated = await answerService.accept(answer.id);
      toast.success('Answer accepted!');
      if (onAccepted) onAccepted(updated);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not accept answer');
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this answer?')) return;
    try {
      await answerService.delete(answer.id);
      toast.success('Answer deleted');
      if (onAccepted) onAccepted(null); // trigger parent refresh
    } catch (err) {
      toast.error('Could not delete answer');
    }
  }

  return (
    <div className={`answer-card ${answer.isAccepted ? 'accepted' : ''}`}>
      <VoteButtons
        count={answer.voteCount}
        onUpvote={() => answerService.voteUp(answer.id)}
        onDownvote={() => answerService.voteDown(answer.id)}
      />

      <div className="answer-body">
        {answer.isAccepted && (
          <div className="accepted-badge">✔ Accepted Answer</div>
        )}

        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: answer.body }}
        />

        <div className="answer-footer">
          {isQuestionOwner && !answer.isAccepted && (
            <button className="btn btn-sm btn-outline" onClick={handleAccept}>
              ✔ Accept
            </button>
          )}
          <button
            className="btn btn-sm btn-ghost"
            onClick={() => setShowComments(v => !v)}
          >
            {showComments ? 'Hide' : 'Show'} Comments ({answer.commentCount || 0})
          </button>
          {isOwner && (
            <button className="btn btn-sm btn-danger" onClick={handleDelete}>
              Delete
            </button>
          )}
          <div className="answer-meta">
            answered by{' '}
            <Link to={`/profile/${answer.authorUsername}`}>
              <strong>{answer.authorUsername}</strong>
            </Link>{' '}
            {timeAgo(answer.createdAt)}
          </div>
        </div>

        {showComments && (
          <CommentBox
            fetchComments={() => commentService.getByAnswer(answer.id)}
            addComment={data => commentService.addToAnswer(answer.id, data)}
          />
        )}
      </div>
    </div>
  );
}

export default AnswerCard;

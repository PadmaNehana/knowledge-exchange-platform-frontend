import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import VoteButtons from '../components/VoteButtons';
import AnswerCard from '../components/AnswerCard';
import CommentBox from '../components/CommentBox';
import questionService from '../services/questionService';
import answerService from '../services/answerService';
import commentService from '../services/commentService';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';

function QuestionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [answerBody, setAnswerBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showQComments, setShowQComments] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [q, ans] = await Promise.all([
        questionService.getById(id),
        answerService.getByQuestion(id),
      ]);
      setQuestion(q);
      // Accepted answers first
      setAnswers(ans.sort((a, b) => (b.isAccepted ? 1 : 0) - (a.isAccepted ? 1 : 0)));
    } catch {
      toast.error('Question not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handlePostAnswer(e) {
    e.preventDefault();
    if (!answerBody.trim() || answerBody.trim().length < 10) {
      toast.error('Answer must be at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const newAnswer = await answerService.create(id, { body: answerBody.trim() });
      setAnswers(prev => [...prev, newAnswer]);
      setAnswerBody('');
      toast.success('Answer posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post answer.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteQuestion() {
    if (!window.confirm('Delete this question? This cannot be undone.')) return;
    try {
      await questionService.delete(id);
      toast.success('Question deleted.');
      navigate('/');
    } catch {
      toast.error('Could not delete question.');
    }
  }

  function handleAnswerUpdate() {
    fetchData();
  }

  if (loading) return (
    <div className="main-content">
      <div className="page-body">
        <div className="spinner-wrap"><div className="spinner" /></div>
      </div>
    </div>
  );

  if (!question) return null;

  const isOwner = isLoggedIn && user?.username === question.authorUsername;

  return (
    <div className="main-content">
      <div className="page-body">

        {/* Question Header */}
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 16, marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.5rem', lineHeight: 1.4, marginBottom: 10 }}>{question.title}</h1>
          <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#6a737c', flexWrap: 'wrap' }}>
            <span>Asked <strong>{timeAgo(question.createdAt)}</strong></span>
            <span>Modified <strong>{timeAgo(question.updatedAt)}</strong></span>
            <span>Viewed <strong>{question.viewCount} times</strong></span>
            {isOwner && (
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/ask?edit=${question.id}`)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={handleDeleteQuestion}>Delete</button>
              </div>
            )}
          </div>
        </div>

        {/* Question Body */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          <VoteButtons
            count={question.voteCount}
            onUpvote={() => questionService.voteUp(question.id)}
            onDownvote={() => questionService.voteDown(question.id)}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              className="prose"
              style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              dangerouslySetInnerHTML={{ __html: question.body }}
            />

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
              {(question.tags || []).map(tag => (
                <Link to={`/tags/${tag}`} key={tag} className="tag">{tag}</Link>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <div style={{ background: '#e3f2fd', borderRadius: 4, padding: '8px 12px', fontSize: 13 }}>
                asked by{' '}
                <Link to={`/profile/${question.authorUsername}`}>
                  <strong>{question.authorUsername}</strong>
                </Link>{' '}
                {timeAgo(question.createdAt)}
              </div>
            </div>

            <button
              className="btn btn-ghost btn-sm mt-1"
              onClick={() => setShowQComments(v => !v)}
            >
              {showQComments ? 'Hide' : 'Show'} Comments
            </button>
            {showQComments && (
              <CommentBox
                fetchComments={() => commentService.getByQuestion(id)}
                addComment={data => commentService.addToQuestion(id, data)}
              />
            )}
          </div>
        </div>

        <hr className="divider" />

        {/* Answers */}
        <h2 style={{ marginBottom: 16, fontSize: '1.2rem' }}>
          {answers.length} Answer{answers.length !== 1 ? 's' : ''}
        </h2>

        {answers.length === 0 ? (
          <p style={{ color: '#6a737c', marginBottom: 24 }}>No answers yet. Be the first!</p>
        ) : (
          answers.map(ans => (
            <AnswerCard
              key={ans.id}
              answer={ans}
              questionAuthorUsername={question.authorUsername}
              onAccepted={handleAnswerUpdate}
            />
          ))
        )}

        <hr className="divider" />

        {/* Post Answer */}
        {isLoggedIn ? (
          <div>
            <h2 style={{ marginBottom: 16, fontSize: '1.2rem' }}>Your Answer</h2>
            {question.isClosed && (
              <div className="alert alert-error">This question is closed and does not accept new answers.</div>
            )}
            {!question.isClosed && (
              <form onSubmit={handlePostAnswer}>
                <div className="form-group">
                  <textarea
                    className="form-input"
                    value={answerBody}
                    onChange={e => setAnswerBody(e.target.value)}
                    rows={10}
                    placeholder="Write your answer here. Be thorough and include code examples if relevant."
                    style={{ resize: 'vertical', fontFamily: 'inherit' }}
                  />
                </div>
                <button type="submit" className="btn btn-orange" disabled={submitting}>
                  {submitting ? 'Posting…' : 'Post Your Answer'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="card text-center" style={{ padding: 28 }}>
            <p style={{ marginBottom: 12 }}>
              <Link to="/login">Log in</Link> or <Link to="/register">sign up</Link> to post an answer.
            </p>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="card">
          <h3 style={{ marginBottom: 8, fontSize: 15 }}>How to Answer</h3>
          <ul style={{ paddingLeft: 18, fontSize: 13, color: '#6a737c', lineHeight: 1.9 }}>
            <li>Read the question carefully</li>
            <li>Answer the question directly</li>
            <li>Include working code examples</li>
            <li>Cite references if applicable</li>
            <li>Be respectful and constructive</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

export default QuestionDetailPage;

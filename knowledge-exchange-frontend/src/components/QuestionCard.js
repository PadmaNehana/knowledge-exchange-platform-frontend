import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { timeAgo, truncate, stripHtml } from '../utils/helpers';

function QuestionCard({ question }) {
  const navigate = useNavigate();
  const hasAccepted = question.answerCount > 0;

  return (
    <div className="question-card">
      <div className="qc-stats">
        <div>
          <div className="qc-stat-value">{question.voteCount ?? 0}</div>
          <div className="qc-stat-label">votes</div>
        </div>
        <div>
          <div className={`qc-stat-value ${hasAccepted ? 'qc-answered' : ''}`}>
            {question.answerCount ?? 0}
          </div>
          <div className="qc-stat-label">answers</div>
        </div>
        <div>
          <div className="qc-stat-value">{question.viewCount ?? 0}</div>
          <div className="qc-stat-label">views</div>
        </div>
      </div>

      <div className="qc-body">
        <div className="qc-title">
          <Link to={`/questions/${question.id}`}>{question.title}</Link>
        </div>
        <div className="qc-excerpt">
          {truncate(stripHtml(question.body), 160)}
        </div>
        <div className="qc-footer">
          {(question.tags || []).map(tag => (
            <span
              key={tag}
              className="tag"
              onClick={() => navigate(`/tags/${tag}`)}
            >
              {tag}
            </span>
          ))}
          <div className="qc-meta">
            asked by{' '}
            <strong>
              <Link to={`/profile/${question.authorUsername}`}>
                {question.authorUsername}
              </Link>
            </strong>
            <br />
            {timeAgo(question.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuestionCard;

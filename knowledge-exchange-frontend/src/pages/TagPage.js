import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import QuestionCard from '../components/QuestionCard';
import questionService from '../services/questionService';

function TagPage() {
  const { tagName } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    questionService.getByTag(tagName)
      .then(data => setQuestions(data.content || []))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, [tagName]);

  return (
    <div className="main-content">
      <div className="page-body">
        <div className="page-header">
          <h1>Questions tagged <span className="tag" style={{ fontSize: '1rem' }}>{tagName}</span></h1>
          <Link to="/ask" className="btn btn-orange">Ask Question</Link>
        </div>
        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : questions.length === 0 ? (
          <div className="card text-center" style={{ padding: 40 }}>
            <p>No questions with this tag yet.</p>
          </div>
        ) : (
          questions.map(q => <QuestionCard key={q.id} question={q} />)
        )}
      </div>
    </div>
  );
}

export default TagPage;

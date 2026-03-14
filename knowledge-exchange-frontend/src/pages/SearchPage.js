import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import QuestionCard from '../components/QuestionCard';
import questionService from '../services/questionService';

function SearchPage() {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('q') || '';
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    if (!keyword) return;
    setLoading(true);
    questionService.search(keyword)
      .then(data => {
        setQuestions(data.content || []);
        setTotalElements(data.totalElements || 0);
      })
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, [keyword]);

  return (
    <div className="main-content">
      <div className="page-body">
        <div className="page-header">
          <h1>Search results for: <em>{keyword}</em></h1>
        </div>

        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : questions.length === 0 ? (
          <div className="card text-center" style={{ padding: 40 }}>
            <p style={{ marginBottom: 12 }}>No questions found for "<strong>{keyword}</strong>".</p>
            <Link to="/ask" className="btn btn-orange">Ask this question</Link>
          </div>
        ) : (
          <>
            <p style={{ marginBottom: 12, color: '#6a737c', fontSize: 14 }}>
              {totalElements} result{totalElements !== 1 ? 's' : ''} found
            </p>
            {questions.map(q => <QuestionCard key={q.id} question={q} />)}
          </>
        )}
      </div>
    </div>
  );
}

export default SearchPage;

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QuestionCard from '../components/QuestionCard';
import questionService from '../services/questionService';
import { SORT_OPTIONS, PAGE_SIZE } from '../utils/constants';

function HomePage() {
  const [questions, setQuestions] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sort, setSort] = useState(SORT_OPTIONS[0]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await questionService.getAll({
        page,
        size: PAGE_SIZE,
        sortBy: sort.value,
        direction: sort.direction,
      });

      setQuestions(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      console.error("Error loading questions:", err);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // FIXED TAG FETCHING
  useEffect(() => {
    questionService
      .getTags()
      .then((data) => {
        // Handle both array and paginated response
        if (Array.isArray(data)) {
          setTags(data);
        } else if (data?.content) {
          setTags(data.content);
        } else {
          setTags([]);
        }
      })
      .catch((err) => {
        console.error("Error loading tags:", err);
        setTags([]);
      });
  }, []);

  return (
    <div className="main-content">
      <div className="page-body">

        {/* Header */}
        <div className="page-header">
          <h1>All Questions</h1>
          <Link to="/ask" className="btn btn-orange">
            Ask Question
          </Link>
        </div>

        {/* Sort bar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 14, color: '#6a737c' }}>
            {totalElements} questions
          </span>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.label}
                className={`btn btn-sm ${sort.label === opt.label ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => {
                  setSort(opt);
                  setPage(0);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
          </div>
        ) : questions.length === 0 ? (
          <div className="card text-center" style={{ padding: 40 }}>
            <p style={{ fontSize: 18, marginBottom: 12 }}>
              No questions yet.
            </p>
            <Link to="/ask" className="btn btn-orange">
              Be the first to ask!
            </Link>
          </div>
        ) : (
          <>
            {questions.map(q => (
              <QuestionCard key={q.id} question={q} />
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  onClick={() => setPage(p => p - 1)}
                  disabled={page === 0}
                >
                  ← Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    className={`page-btn ${i === page ? 'active' : ''}`}
                    onClick={() => setPage(i)}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  className="page-btn"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= totalPages - 1}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 15 }}>
            Popular Tags
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Array.isArray(tags) && tags.slice(0, 20).map(tag => (
              <span
                key={tag.id}
                className="tag"
                onClick={() => navigate(`/tags/${tag.name}`)}
              >
                {tag.name}
              </span>
            ))}

            {tags.length === 0 && (
              <p style={{ fontSize: 13, color: '#6a737c' }}>
                No tags yet.
              </p>
            )}
          </div>
        </div>

        {/* About card */}
        <div className="card mt-2">
          <h3 style={{ marginBottom: 8, fontSize: 15 }}>
            About
          </h3>

          <p style={{ fontSize: 13, color: '#6a737c', lineHeight: 1.7 }}>
            Knowledge Exchange is a community-driven Q&amp;A platform.
            Ask questions, share answers, and grow together.
          </p>

          <Link
            to="/ask"
            className="btn btn-orange btn-sm mt-2"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            Ask a Question
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default HomePage;
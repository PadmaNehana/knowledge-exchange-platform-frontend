import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import questionService from '../services/questionService';
import toast from 'react-hot-toast';

function AskQuestionPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', tags: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [allTags, setAllTags] = useState([]);

  useEffect(() => {
    questionService.getTags().then(setTags => setAllTags(setTags)).catch(() => {});
  }, []);

  function validate() {
    const e = {};
    if (!form.title.trim() || form.title.trim().length < 10)
      e.title = 'Title must be at least 10 characters.';
    if (!form.body.trim() || form.body.trim().length < 20)
      e.body = 'Body must be at least 20 characters.';
    return e;
  }

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length > 0) { setErrors(e2); return; }

    const tags = form.tags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 5);

    setSubmitting(true);
    try {
      const created = await questionService.create({
        title: form.title.trim(),
        body: form.body.trim(),
        tags,
      });
      toast.success('Question posted!');
      navigate(`/questions/${created.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post question.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="main-content">
      <div className="page-body">
        <div className="page-header">
          <h1>Ask a Public Question</h1>
        </div>

        <div className="alert alert-info" style={{ marginBottom: 20 }}>
          <strong>Tips for a good question:</strong> Be specific, include relevant context,
          describe what you've already tried, and keep your title concise.
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <p className="form-hint">Be specific and imagine you're asking a question to another person.</p>
              <input
                className="form-input"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. How do I sort a list of objects by a property in Java?"
                maxLength={300}
                autoFocus
              />
              {errors.title && <p className="form-error">{errors.title}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Body</label>
              <p className="form-hint">
                Include all the information someone would need to answer your question.
                Describe the problem in detail.
              </p>
              <textarea
                className="form-input"
                name="body"
                value={form.body}
                onChange={handleChange}
                rows={12}
                placeholder="Describe your problem in detail. Include code snippets, error messages, and what you have already tried."
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />
              {errors.body && <p className="form-error">{errors.body}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <p className="form-hint">
                Add up to 5 tags to describe what your question is about. Separate tags with commas.
              </p>
              <input
                className="form-input"
                type="text"
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="e.g. java, spring-boot, rest-api"
              />
              {/* Live tag preview */}
              {form.tags && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  {form.tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 5).map(t => (
                    <span key={t} className="tag">{t.toLowerCase()}</span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="submit"
                className="btn btn-orange"
                disabled={submitting}
              >
                {submitting ? 'Posting…' : 'Post Your Question'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate(-1)}
              >
                Discard
              </button>
            </div>
          </form>
        </div>
      </div>

      <aside className="sidebar">
        <div className="card">
          <h3 style={{ marginBottom: 10, fontSize: 15 }}>Writing a good question</h3>
          <ul style={{ paddingLeft: 18, fontSize: 13, color: '#6a737c', lineHeight: 1.9 }}>
            <li>Summarize your problem in the title</li>
            <li>Describe the expected and actual behavior</li>
            <li>Include relevant code or error messages</li>
            <li>Explain what you've already tried</li>
            <li>Use tags to categorize your question</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

export default AskQuestionPage;

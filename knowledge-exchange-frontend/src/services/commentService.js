import api from './api';

const commentService = {
  getByQuestion(questionId) {
    return api.get(`/questions/${questionId}/comments`).then(r => r.data);
  },

  getByAnswer(answerId) {
    return api.get(`/answers/${answerId}/comments`).then(r => r.data);
  },

  addToQuestion(questionId, data) {
    return api.post(`/questions/${questionId}/comments`, data).then(r => r.data);
  },

  addToAnswer(answerId, data) {
    return api.post(`/answers/${answerId}/comments`, data).then(r => r.data);
  },

  update(id, data) {
    return api.put(`/comments/${id}`, data).then(r => r.data);
  },

  delete(id) {
    return api.delete(`/comments/${id}`).then(r => r.data);
  },
};

export default commentService;

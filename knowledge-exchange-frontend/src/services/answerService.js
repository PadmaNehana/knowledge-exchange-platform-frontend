import api from './api';

const answerService = {
 getByQuestion(questionId, page = 0, size = 10) {
  return api
    .get(`/questions/${questionId}/answers`, { params: { page, size } })
    .then(r => r.data.content || r.data);
},

  getById(id) {
    return api.get(`/answers/${id}`).then(r => r.data);
  },

  create(questionId, data) {
    return api.post(`/questions/${questionId}/answers`, data).then(r => r.data);
  },

  update(id, data) {
    return api.put(`/answers/${id}`, data).then(r => r.data);
  },

  delete(id) {
    return api.delete(`/answers/${id}`).then(r => r.data);
  },

  accept(id) {
    return api.post(`/answers/${id}/accept`).then(r => r.data);
  },

  voteUp(id) {
    return api.post(`/votes/answers/${id}`, null, { params: { value: 1 } }).then(r => r.data);
  },

  voteDown(id) {
    return api.post(`/votes/answers/${id}`, null, { params: { value: -1 } }).then(r => r.data);
  },
};

export default answerService;

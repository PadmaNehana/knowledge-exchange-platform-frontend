import api from './api';

const questionService = {
  getAll({ page = 0, size = 10, sortBy = 'createdAt', direction = 'desc' } = {}) {
    return api.get('/questions', { params: { page, size, sortBy, direction } }).then(r => r.data);
  },

  getById(id) {
    return api.get(`/questions/${id}`).then(r => r.data);
  },

  search(keyword, page = 0, size = 10) {
    return api.get('/questions/search', { params: { keyword, page, size } }).then(r => r.data);
  },

  getByTag(tagName, page = 0, size = 10) {
    return api.get(`/questions/tag/${tagName}`, { params: { page, size } }).then(r => r.data);
  },

  getByUser(userId, page = 0, size = 10) {
    return api.get(`/questions/user/${userId}`, { params: { page, size } }).then(r => r.data);
  },

  create(data) {
    return api.post('/questions', data).then(r => r.data);
  },

  update(id, data) {
    return api.put(`/questions/${id}`, data).then(r => r.data);
  },

  delete(id) {
    return api.delete(`/questions/${id}`).then(r => r.data);
  },

  voteUp(id) {
    return api.post(`/votes/questions/${id}`, null, { params: { value: 1 } }).then(r => r.data);
  },

  voteDown(id) {
    return api.post(`/votes/questions/${id}`, null, { params: { value: -1 } }).then(r => r.data);
  },

  getTags() {
    return api.get('/tags').then(r => r.data);
  },
};

export default questionService;

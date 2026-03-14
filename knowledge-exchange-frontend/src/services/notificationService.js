import api from './api';

const notificationService = {

  getAll() {
    return api.get('/notifications').then(res => res.data);
  }

};

export default notificationService;
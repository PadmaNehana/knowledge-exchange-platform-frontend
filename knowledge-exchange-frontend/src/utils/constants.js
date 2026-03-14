export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

export const TOKEN_KEY = 'ke_token';
export const USER_KEY = 'ke_user';

export const ROLES = {
  USER: 'ROLE_USER',
  ADMIN: 'ROLE_ADMIN',
};

export const VOTE = {
  UP: 1,
  DOWN: -1,
};

export const PAGE_SIZE = 10;

export const SORT_OPTIONS = [
  { label: 'Newest', value: 'createdAt', direction: 'desc' },
  { label: 'Oldest', value: 'createdAt', direction: 'asc' },
  { label: 'Most Voted', value: 'voteCount', direction: 'desc' },
  { label: 'Most Viewed', value: 'viewCount', direction: 'desc' },
];

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ASK: '/ask',
  QUESTION: '/questions/:id',
  PROFILE: '/profile/:username',
  ADMIN: '/admin',
  SEARCH: '/search',
  TAG: '/tags/:tagName',
};

import { formatDistanceToNow, parseISO } from 'date-fns';

/**
 * Format an ISO date string as "X ago"
 */
export function timeAgo(dateString) {
  if (!dateString) return '';
  try {
    return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
  } catch {
    return dateString;
  }
}

/**
 * Truncate a string to maxLen characters
 */
export function truncate(str, maxLen = 150) {
  if (!str) return '';
  return str.length > maxLen ? str.substring(0, maxLen) + '...' : str;
}

/**
 * Get initials from a username for avatar fallback
 */
export function getInitials(username = '') {
  return username.slice(0, 2).toUpperCase();
}

/**
 * Format a number with K/M suffix
 */
export function formatCount(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

/**
 * Build a query string from an object
 */
export function buildQuery(params = {}) {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return q ? `?${q}` : '';
}

/**
 * Parse JWT payload (no verification — display only)
 */
export function parseJwt(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

/**
 * Check if a JWT token is expired
 */
export function isTokenExpired(token) {
  const payload = parseJwt(token);
  if (!payload || !payload.exp) return true;
  return payload.exp * 1000 < Date.now();
}

/**
 * Strip HTML tags from a string (for preview)
 */
export function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, '');
}

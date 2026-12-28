const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseErrorResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const message =
    payload?.message ||
    payload?.error ||
    `Request failed with status ${response.status}`;
  const fieldErrors = payload?.fieldErrors || {};
  return new ApiError(message, response.status, fieldErrors);
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function fetchIssues({
  status = '',
  category = '',
  q = '',
  page = 0,
  size = 6,
  sortBy = 'createdAt',
  sortDir = 'desc',
} = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (category) params.set('category', category);
  if (q.trim()) params.set('q', q.trim());
  params.set('page', String(page));
  params.set('size', String(size));
  params.set('sortBy', sortBy);
  params.set('sortDir', sortDir);
  return request(`/issues?${params.toString()}`);
}

export function fetchCategories() {
  return request('/issues/categories');
}

export function createIssue(payload) {
  return request('/issues', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateIssueStatus(id, status) {
  return request(`/issues/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteIssue(id) {
  return request(`/issues/${id}`, {
    method: 'DELETE',
  });
}

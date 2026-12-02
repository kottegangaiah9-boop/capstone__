const PRIMARY_API_URL = '/api';
const FALLBACK_API_URL = 'http://127.0.0.1:5000/api';

export const getAuthToken = () => localStorage.getItem('token');
export const setAuthToken = (token: string) => localStorage.setItem('token', token);
export const removeAuthToken = () => localStorage.removeItem('token');

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Try relative proxy endpoint first
  let response: Response;
  let url = `${PRIMARY_API_URL}${endpoint}`;

  try {
    response = await fetch(url, { ...options, headers });
    const contentType = response.headers.get('content-type') || '';
    
    // If response returned HTML (proxy fallback or 404 HTML), retry directly on Flask port 5000
    if (contentType.includes('text/html')) {
      url = `${FALLBACK_API_URL}${endpoint}`;
      response = await fetch(url, { ...options, headers });
    }
  } catch (err) {
    // Retry directly on Flask port 5000 if network proxy failed
    url = `${FALLBACK_API_URL}${endpoint}`;
    response = await fetch(url, { ...options, headers });
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    throw new Error('Backend server is starting or unreachable. Please verify Flask server on http://127.0.0.1:5000.');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'An error occurred during API request.');
  }

  return data;
}

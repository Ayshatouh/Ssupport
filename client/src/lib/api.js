export async function api(path, options = {}) {
  const { method = 'GET', body, signal } = options;
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'include',
      signal,
      headers: isForm || body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    const networkError = new Error('Could not reach the server. Check your connection and try again.');
    networkError.status = 0;
    throw networkError;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON response.
  }

  if (!response.ok) {
    const error = new Error(payload?.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.details = payload?.details || null;
    if (response.status === 401 && !path.startsWith('/auth/login')) {
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    throw error;
  }

  return payload;
}

export function fieldErrorsFrom(error) {
  return error?.details && typeof error.details === 'object' ? error.details : {};
}

export function formatApiError(error, fallback = 'Something went wrong. Please try again.') {
  return error?.message || fallback;
}

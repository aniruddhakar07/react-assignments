import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'
).replace(/\/$/, '');

/**
 * Dedicated Axios instance configured for JSON Server REST API
 */
export const blogApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4500,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

// Subscribers for real-time REST API telemetry inspector
const telemetrySubscribers = new Set();

export function subscribeToApiLogs(callback) {
  telemetrySubscribers.add(callback);
  return () => telemetrySubscribers.delete(callback);
}

function emitApiLog(entry) {
  const logItem = {
    id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString(),
    ...entry
  };
  telemetrySubscribers.forEach((cb) => cb(logItem));
}

// Axios Request Interceptor: stamp start time
blogApiClient.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: performance.now() };
    return config;
  },
  (error) => Promise.reject(error)
);

// Axios Response Interceptor: record status & latency
blogApiClient.interceptors.response.use(
  (response) => {
    const start = response.config?.metadata?.startTime ?? performance.now();
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    emitApiLog({
      method: (response.config?.method || 'GET').toUpperCase(),
      endpoint: response.config?.url || '/blogs',
      status: response.status,
      statusText: response.statusText || 'OK',
      durationMs,
      ok: true
    });
    return response;
  },
  (error) => {
    const start = error.config?.metadata?.startTime ?? performance.now();
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    const status = error.response?.status || 'ERR_NETWORK';
    const statusText =
      error.response?.statusText ||
      (error.code === 'ECONNABORTED' ? 'Request Timeout' : 'Connection Refused');

    emitApiLog({
      method: (error.config?.method || 'GET').toUpperCase(),
      endpoint: error.config?.url || '/blogs',
      status,
      statusText,
      durationMs,
      ok: false
    });
    return Promise.reject(error);
  }
);

/**
 * Helper to trigger an intentional Axios error when "Simulate API Error" is toggled on
 */
async function triggerSimulatedFailure(method, endpoint) {
  await new Promise((resolve) => setTimeout(resolve, 380));
  emitApiLog({
    method,
    endpoint,
    status: 503,
    statusText: 'Simulated API Outage',
    durationMs: 380,
    ok: false
  });
  const simulatedError = new Error(
    `503 Service Unavailable: Simulated REST API failure on ${method} ${API_BASE_URL}${endpoint}`
  );
  simulatedError.isSimulated = true;
  simulatedError.status = 503;
  throw simulatedError;
}

/**
 * READ ALL — GET /blogs
 */
export async function fetchAllBlogs({ simulateError = false } = {}) {
  if (simulateError) {
    await triggerSimulatedFailure('GET', '/blogs');
  }
  const response = await blogApiClient.get('/blogs');
  return response.data;
}

/**
 * READ ONE — GET /blogs/:id
 */
export async function fetchBlogById(id, { simulateError = false } = {}) {
  if (simulateError) {
    await triggerSimulatedFailure('GET', `/blogs/${id}`);
  }
  const response = await blogApiClient.get(`/blogs/${id}`);
  return response.data;
}

/**
 * CREATE — POST /blogs
 */
export async function createBlogPost(blogData, { simulateError = false } = {}) {
  if (simulateError) {
    await triggerSimulatedFailure('POST', '/blogs');
  }
  const response = await blogApiClient.post('/blogs', blogData);
  return response.data;
}

/**
 * UPDATE — PUT /blogs/:id
 */
export async function updateBlogPost(id, blogData, { simulateError = false } = {}) {
  if (simulateError) {
    await triggerSimulatedFailure('PUT', `/blogs/${id}`);
  }
  const response = await blogApiClient.put(`/blogs/${id}`, blogData);
  return response.data;
}

/**
 * DELETE — DELETE /blogs/:id
 */
export async function deleteBlogPost(id, { simulateError = false } = {}) {
  if (simulateError) {
    await triggerSimulatedFailure('DELETE', `/blogs/${id}`);
  }
  const response = await blogApiClient.delete(`/blogs/${id}`);
  return response.data;
}

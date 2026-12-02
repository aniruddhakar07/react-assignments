const OMDB_PROXY_ENDPOINT = '/api/omdb';

// In-memory optimization caches to avoid redundant network requests
const searchCache = new Map();
const detailsCache = new Map();

/**
 * Builds a relative request URL to our backend OMDb proxy (`/api/omdb`).
 * The OMDb API key is stored and attached exclusively on the backend server.
 */
function buildProxyUrl(params) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim());
    }
  });
  return `${OMDB_PROXY_ENDPOINT}?${searchParams.toString()}`;
}

/**
 * Searches movies/series via the backend OMDb proxy (`/api/omdb`).
 *
 * @param {Object} params
 * @param {string} params.query - Movie title search term
 * @param {string} params.type - Optional filter ('', 'movie', 'series', 'episode')
 * @param {string} params.year - Optional 4-digit release year
 * @param {number} params.page - 1-indexed page number
 * @param {AbortSignal} [params.signal] - Optional AbortController signal
 */
export async function searchMovies({
  query,
  type = '',
  year = '',
  page = 1,
  signal,
}) {
  const cleanQuery = (query || '').trim();
  const cleanType = type === 'all' ? '' : (type || '').trim();
  const cleanYear = (year || '').trim();

  if (!cleanQuery) {
    return {
      Response: 'Idle',
      Search: [],
      totalResults: 0,
      fromCache: false,
    };
  }

  const cacheKey = `${cleanQuery.toLowerCase()}|${cleanType}|${cleanYear}|${page}`;
  if (searchCache.has(cacheKey)) {
    const cached = searchCache.get(cacheKey);
    return { ...cached, fromCache: true };
  }

  const url = buildProxyUrl({
    s: cleanQuery,
    page,
    type: cleanType,
    y: cleanYear,
  });

  const response = await fetch(url, { signal });
  let data = null;

  try {
    data = await response.json();
  } catch {
    throw new Error(`Movie service returned an invalid response (${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(
      data?.Error || `Backend movie service error (${response.status}).`
    );
  }

  if (data.Response === 'True') {
    const normalized = {
      Response: 'True',
      Search: Array.isArray(data.Search) ? data.Search : [],
      totalResults: Number(data.totalResults) || 0,
      fromCache: false,
    };
    searchCache.set(cacheKey, normalized);
    return normalized;
  }

  return {
    Response: 'False',
    Error: data.Error || 'No matching movies or series found.',
    Search: [],
    totalResults: 0,
    fromCache: false,
  };
}

/**
 * Fetches full Movie Details by `imdbID` (`?i=tt...&plot=full`)
 * through the backend OMDb proxy (`/api/omdb`).
 *
 * @param {Object} params
 * @param {string} params.imdbID - IMDb identifier (e.g. "tt1375666")
 */
export async function getMovieDetails({ imdbID }) {
  if (!imdbID) {
    throw new Error('Missing IMDb ID.');
  }

  if (detailsCache.has(imdbID)) {
    return { ...detailsCache.get(imdbID), fromCache: true };
  }

  const url = buildProxyUrl({
    i: imdbID,
    plot: 'full',
  });

  const response = await fetch(url);
  let data = null;

  try {
    data = await response.json();
  } catch {
    throw new Error(`Movie details service error (${response.status}).`);
  }

  if (!response.ok || data.Response !== 'True') {
    throw new Error(data?.Error || 'Could not load movie details.');
  }

  const payload = { ...data, fromCache: false };
  detailsCache.set(imdbID, payload);
  return payload;
}

/**
 * Returns the number of cached search queries and details lookups for telemetry.
 */
export function getCacheStats() {
  return {
    searchEntries: searchCache.size,
    detailsEntries: detailsCache.size,
  };
}

const OMDB_UPSTREAM_URL = 'https://www.omdbapi.com/';
const ALLOWED_PARAMS = new Set(['s', 'i', 't', 'type', 'y', 'page', 'plot']);

function jsonResponse(payload, status = 200) {
  return Response.json(payload, {
    status,
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET(request) {
  const apiKey = (process.env.OMDB_API_KEY || '').trim();
  if (!apiKey) {
    console.error('[api/omdb] OMDB_API_KEY environment variable is not configured.');
    return jsonResponse(
      {
        Response: 'False',
        Error: 'Movie API service is not configured on the server.',
      },
      500
    );
  }

  try {
    const requestUrl = new URL(request.url);
    const upstreamUrl = new URL(OMDB_UPSTREAM_URL);
    let hasLookupParam = false;

    for (const [key, value] of requestUrl.searchParams.entries()) {
      const cleanVal = value.trim();
      if (!cleanVal || !ALLOWED_PARAMS.has(key)) continue;
      upstreamUrl.searchParams.set(key, cleanVal);
      if (key === 's' || key === 'i' || key === 't') {
        hasLookupParam = true;
      }
    }

    if (!hasLookupParam) {
      return jsonResponse(
        {
          Response: 'False',
          Error: 'Missing required search parameter (s, i, or t).',
        },
        400
      );
    }

    // Attach secret OMDb API key strictly on the Vercel backend
    upstreamUrl.searchParams.set('apikey', apiKey);

    const upstreamRes = await fetch(upstreamUrl.toString(), {
      headers: { Accept: 'application/json' },
    });

    if (!upstreamRes.ok) {
      console.error(`[api/omdb] Upstream OMDb HTTP error: ${upstreamRes.status}`);
      return jsonResponse(
        {
          Response: 'False',
          Error: `Upstream movie service error (${upstreamRes.status}).`,
        },
        502
      );
    }

    const data = await upstreamRes.json();
    return jsonResponse(data, 200);
  } catch (err) {
    console.error('[api/omdb] Failed to query OMDb:', err?.message || 'Unknown error');
    return jsonResponse(
      {
        Response: 'False',
        Error: 'Unable to reach OMDb API from the backend server.',
      },
      502
    );
  }
}

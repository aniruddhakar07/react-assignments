import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * Loads key=value pairs from the project root `.env` file into `process.env`
 * without requiring external dependencies. Existing environment variables take precedence.
 */
function loadBackendEnv() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadBackendEnv();

const PORT = Number(process.env.BACKEND_PORT || process.env.PORT || 3002);
const OMDB_API_KEY = (process.env.OMDB_API_KEY || '').trim();
const OMDB_UPSTREAM_URL = 'https://www.omdbapi.com/';

// Only forward safe, explicitly allowed OMDb query parameters from the client
const ALLOWED_PARAMS = new Set(['s', 'i', 't', 'type', 'y', 'page', 'plot']);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || '/', `http://localhost:${PORT}`);

    if (req.method !== 'GET') {
      return sendJson(res, 405, {
        Response: 'False',
        Error: 'Method not allowed.',
      });
    }

    if (requestUrl.pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        service: 'cinepulse-omdb-backend',
        configured: Boolean(OMDB_API_KEY),
      });
    }

    if (requestUrl.pathname === '/api/omdb') {
      if (!OMDB_API_KEY) {
        return sendJson(res, 500, {
          Response: 'False',
          Error: 'Movie API service is not configured on the server.',
        });
      }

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
        return sendJson(res, 400, {
          Response: 'False',
          Error: 'Missing required search parameter (s, i, or t).',
        });
      }

      // Attach secret OMDb API key strictly on the backend
      upstreamUrl.searchParams.set('apikey', OMDB_API_KEY);

      const upstreamRes = await fetch(upstreamUrl.toString(), {
        headers: { Accept: 'application/json' },
      });

      if (!upstreamRes.ok) {
        return sendJson(res, 502, {
          Response: 'False',
          Error: `Upstream movie service error (${upstreamRes.status}).`,
        });
      }

      const data = await upstreamRes.json();
      return sendJson(res, 200, data);
    }

    return sendJson(res, 404, {
      Response: 'False',
      Error: 'Endpoint not found.',
    });
  } catch {
    // Never leak internal URLs or secrets in error responses
    return sendJson(res, 502, {
      Response: 'False',
      Error: 'Unable to reach OMDb API from the backend server.',
    });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  const keyStatus = OMDB_API_KEY ? 'loaded (hidden)' : 'MISSING in .env';
  console.log(
    `[OMDB-BACKEND] Proxy listening on http://127.0.0.1:${PORT}/api/omdb | Key: ${keyStatus}`
  );
});

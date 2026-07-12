// Tasks REST API — Node.js built-ins only (node:http, node:crypto).
// In-memory store, no external dependencies.

import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// ---- Configuration (bounds are security-relevant; keep them explicit) ----
const MAX_BODY_BYTES = 16 * 1024; // reject request bodies larger than 16 KiB
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100; // hard ceiling on page size
const TITLE_MAX = 200;
const PRIORITIES = new Set(['low', 'normal', 'high']);
const DEFAULT_PRIORITY = 'normal';

// ---- Store -------------------------------------------------------------
// A Map preserves insertion order, which is the stable list ordering
// (creation order). Replacing a value via PUT keeps the key's position.
export function createStore() {
  const tasks = new Map();
  return {
    insert(task) { tasks.set(task.id, task); return task; },
    get(id) { return tasks.get(id); },
    replace(id, task) { tasks.set(id, task); return task; },
    remove(id) { return tasks.delete(id); },
    list() { return [...tasks.values()]; },
  };
}

// ---- HTTP response helpers --------------------------------------------
function sendJson(res, status, body, requestId, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'X-Request-Id': requestId,
    ...extraHeaders,
  });
  res.end(payload);
}

function sendError(res, status, code, message, requestId, details, extraHeaders) {
  const error = { code, message, requestId };
  if (details) error.details = details;
  sendJson(res, status, { error }, requestId, extraHeaders);
}

function sendNoContent(res, requestId) {
  res.writeHead(204, { 'X-Request-Id': requestId });
  res.end();
}

// ---- Request body reading (size-bounded, malformed-safe) --------------
// Resolves with a Buffer no larger than `limit`. On overflow it stops
// buffering (bounded memory) but keeps draining the socket so the caller
// can still send a clean 413 response, then rejects with PAYLOAD_TOO_LARGE.
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let overflowed = false;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        overflowed = true;
        return; // drop chunk: never let the buffer exceed the limit
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (overflowed) {
        const err = new Error('request body exceeds limit');
        err.code = 'PAYLOAD_TOO_LARGE';
        reject(err);
        return;
      }
      resolve(Buffer.concat(chunks));
    });
    req.on('error', reject);
  });
}

function parseJsonBody(raw) {
  const text = raw.toString('utf8');
  if (text.trim() === '') {
    const err = new Error('request body is empty');
    err.code = 'MALFORMED_JSON';
    throw err;
  }
  try {
    return JSON.parse(text);
  } catch {
    const err = new Error('request body is not valid JSON');
    err.code = 'MALFORMED_JSON';
    throw err;
  }
}

// ---- Validation --------------------------------------------------------
// Returns { ok: true, value } or { ok: false, details: [{field, message}] }.
function validateTaskInput(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, details: [{ field: '', message: 'request body must be a JSON object' }] };
  }

  const details = [];
  const { title, priority } = body;

  if (title === undefined || title === null) {
    details.push({ field: 'title', message: 'title is required' });
  } else if (typeof title !== 'string') {
    details.push({ field: 'title', message: 'title must be a string' });
  } else if (title.trim().length < 1 || title.length > TITLE_MAX) {
    details.push({ field: 'title', message: `title must be 1-${TITLE_MAX} non-blank characters` });
  }

  let resolvedPriority = DEFAULT_PRIORITY;
  if (priority === undefined || priority === null) {
    resolvedPriority = DEFAULT_PRIORITY;
  } else if (typeof priority !== 'string' || !PRIORITIES.has(priority)) {
    details.push({ field: 'priority', message: 'priority must be one of: low, normal, high' });
  } else {
    resolvedPriority = priority;
  }

  if (details.length > 0) return { ok: false, details };
  return { ok: true, value: { title, priority: resolvedPriority } };
}

// Parse a query param that must be a non-negative integer.
// Returns { ok:true, value } or { ok:false }. Absent -> ok with fallback.
function parseNonNegativeInt(raw, fallback) {
  if (raw === null) return { ok: true, value: fallback };
  if (!/^\d+$/.test(raw)) return { ok: false };
  return { ok: true, value: Number(raw) };
}

// ---- Route handlers ----------------------------------------------------
function handleList(req, res, store, requestId, url) {
  const limitParsed = parseNonNegativeInt(url.searchParams.get('limit'), DEFAULT_LIMIT);
  const offsetParsed = parseNonNegativeInt(url.searchParams.get('offset'), 0);

  if (!limitParsed.ok || !offsetParsed.ok) {
    return sendError(res, 400, 'INVALID_QUERY_PARAM',
      'limit and offset must be non-negative integers', requestId);
  }
  if (limitParsed.value < 1) {
    return sendError(res, 400, 'INVALID_QUERY_PARAM',
      'limit must be at least 1', requestId);
  }

  const limit = Math.min(limitParsed.value, MAX_LIMIT); // bounded page size
  const offset = offsetParsed.value;
  const all = store.list(); // stable creation order

  sendJson(res, 200, {
    data: all.slice(offset, offset + limit),
    pagination: { total: all.length, limit, offset },
  }, requestId);
}

function handleGetOne(req, res, store, requestId, id) {
  const task = store.get(id);
  if (!task) {
    return sendError(res, 404, 'NOT_FOUND', `task ${id} not found`, requestId);
  }
  sendJson(res, 200, task, requestId);
}

function handleCreate(req, res, store, requestId, body) {
  const result = validateTaskInput(body);
  if (!result.ok) {
    return sendError(res, 422, 'VALIDATION_ERROR', 'task validation failed', requestId, result.details);
  }
  const now = new Date().toISOString();
  const task = {
    id: randomUUID(),
    title: result.value.title,
    priority: result.value.priority,
    createdAt: now,
    updatedAt: now,
  };
  store.insert(task);
  sendJson(res, 201, task, requestId, { Location: `/tasks/${task.id}` });
}

function handleReplace(req, res, store, requestId, id, body) {
  const existing = store.get(id);
  if (!existing) {
    return sendError(res, 404, 'NOT_FOUND', `task ${id} not found`, requestId);
  }
  const result = validateTaskInput(body);
  if (!result.ok) {
    return sendError(res, 422, 'VALIDATION_ERROR', 'task validation failed', requestId, result.details);
  }
  // Idempotency: only advance updatedAt when the content actually changes,
  // so repeated identical PUTs converge to the same representation.
  const changed =
    existing.title !== result.value.title || existing.priority !== result.value.priority;
  const updated = {
    id: existing.id,
    title: result.value.title,
    priority: result.value.priority,
    createdAt: existing.createdAt,
    updatedAt: changed ? new Date().toISOString() : existing.updatedAt,
  };
  store.replace(id, updated);
  sendJson(res, 200, updated, requestId);
}

function handleDelete(req, res, store, requestId, id) {
  const removed = store.remove(id);
  if (!removed) {
    return sendError(res, 404, 'NOT_FOUND', `task ${id} not found`, requestId);
  }
  sendNoContent(res, requestId);
}

// ---- Router ------------------------------------------------------------
const ITEM_PATH = /^\/tasks\/([^/]+)$/;

async function route(req, res, store, requestId) {
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;
  const method = req.method;

  if (pathname === '/health' && method === 'GET') {
    return sendJson(res, 200, { status: 'ok' }, requestId);
  }

  // Collection: /tasks
  if (pathname === '/tasks') {
    if (method === 'GET') return handleList(req, res, store, requestId, url);
    if (method === 'POST') {
      const body = await readAndParse(req, res, requestId);
      if (body === undefined) return; // response already sent (413/400)
      return handleCreate(req, res, store, requestId, body);
    }
    return methodNotAllowed(res, requestId, ['GET', 'POST']);
  }

  // Item: /tasks/:id
  const match = pathname.match(ITEM_PATH);
  if (match) {
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      // Malformed percent-encoding (e.g. /tasks/%). Bad input, not a fault.
      return sendError(res, 400, 'INVALID_ID', 'malformed task id in path', requestId);
    }
    if (method === 'GET') return handleGetOne(req, res, store, requestId, id);
    if (method === 'DELETE') return handleDelete(req, res, store, requestId, id);
    if (method === 'PUT') {
      const body = await readAndParse(req, res, requestId);
      if (body === undefined) return;
      return handleReplace(req, res, store, requestId, id, body);
    }
    return methodNotAllowed(res, requestId, ['GET', 'PUT', 'DELETE']);
  }

  return sendError(res, 404, 'NOT_FOUND', `no route for ${method} ${pathname}`, requestId);
}

function methodNotAllowed(res, requestId, allowed) {
  sendError(res, 405, 'METHOD_NOT_ALLOWED', 'method not allowed', requestId, undefined,
    { Allow: allowed.join(', ') });
}

// Reads + JSON-parses a request body, sending the appropriate error
// response on failure. Returns the parsed body, or undefined if a response
// was already sent (caller must then stop).
async function readAndParse(req, res, requestId) {
  let raw;
  try {
    raw = await readBody(req, MAX_BODY_BYTES);
  } catch (err) {
    if (err.code === 'PAYLOAD_TOO_LARGE') {
      sendError(res, 413, 'PAYLOAD_TOO_LARGE',
        `request body exceeds ${MAX_BODY_BYTES} bytes`, requestId);
      return undefined;
    }
    throw err;
  }
  try {
    return parseJsonBody(raw);
  } catch (err) {
    if (err.code === 'MALFORMED_JSON') {
      sendError(res, 400, 'MALFORMED_JSON', err.message, requestId);
      return undefined;
    }
    throw err;
  }
}

// ---- Server factory ----------------------------------------------------
export function createServer() {
  const store = createStore();
  const server = http.createServer((req, res) => {
    // Honor a caller-supplied correlation id only if it is safe to echo back
    // into a response header (no CRLF/injection); otherwise mint our own.
    const incoming = req.headers['x-request-id'];
    const requestId =
      typeof incoming === 'string' && /^[A-Za-z0-9._-]{1,128}$/.test(incoming)
        ? incoming
        : randomUUID();
    route(req, res, store, requestId).catch((err) => {
      // Last-resort guard: never crash the process, never leak internals.
      // The recovery itself must not throw (the client may already be gone),
      // or the throw would resurface as an unhandled rejection.
      try {
        // eslint-disable-next-line no-console
        console.error(`[${requestId}] unhandled error:`, err);
        if (!res.headersSent) {
          sendError(res, 500, 'INTERNAL_ERROR', 'internal server error', requestId);
        }
        if (!res.writableEnded) res.end();
      } catch {
        res.destroy();
      }
    });
  });
  // Malformed HTTP (bad request line/headers) — close the socket cleanly
  // instead of letting the error bubble up and crash the process.
  server.on('clientError', (err, socket) => {
    if (socket.writable) {
      socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    } else {
      socket.destroy();
    }
  });
  return server;
}

// ---- CLI entry point ---------------------------------------------------
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  const server = createServer();
  server.listen(port, host, () => {
    const addr = server.address();
    // eslint-disable-next-line no-console
    console.log(`tasks API listening on http://${host}:${addr.port}`);
  });
}

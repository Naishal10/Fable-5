// Integration tests for the tasks API — node:test + node:assert only.
// Each test starts its OWN fresh server on an ephemeral port (port 0), so
// there is no shared state and no ordering dependence between tests.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from './server.mjs';

// Start a fresh server, return { base, close }. Isolated store per call.
async function startServer() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

// Run `fn(base)` against a fresh server, always closing it afterwards.
async function withServer(fn) {
  const s = await startServer();
  try {
    return await fn(s.base);
  } finally {
    await s.close();
  }
}

// Raw POST that lets us send an arbitrary (possibly invalid) body.
function postRaw(base, path, body, headers = {}) {
  return fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body,
  });
}

function createTask(base, payload) {
  return postRaw(base, '/tasks', JSON.stringify(payload));
}

// ---- Happy paths -------------------------------------------------------

test('POST /tasks creates a task with defaults', async () => {
  await withServer(async (base) => {
    const res = await createTask(base, { title: 'write tests' });
    assert.equal(res.status, 201);
    assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8');
    const task = await res.json();
    assert.ok(task.id, 'has an id');
    assert.equal(res.headers.get('location'), `/tasks/${task.id}`);
    assert.equal(task.title, 'write tests');
    assert.equal(task.priority, 'normal', 'defaults to normal');
    assert.equal(task.createdAt, task.updatedAt);
    assert.ok(!Number.isNaN(Date.parse(task.createdAt)), 'createdAt is an ISO date');
    assert.ok(res.headers.get('x-request-id'), 'echoes a request id');
  });
});

test('POST /tasks honors an explicit priority', async () => {
  await withServer(async (base) => {
    const res = await createTask(base, { title: 'urgent', priority: 'high' });
    assert.equal(res.status, 201);
    const task = await res.json();
    assert.equal(task.priority, 'high');
  });
});

test('GET /tasks/:id returns a created task', async () => {
  await withServer(async (base) => {
    const created = await (await createTask(base, { title: 'fetch me' })).json();
    const res = await fetch(`${base}/tasks/${created.id}`);
    assert.equal(res.status, 200);
    const task = await res.json();
    assert.deepEqual(task, created);
  });
});

test('GET /tasks lists tasks in stable creation order', async () => {
  await withServer(async (base) => {
    const titles = ['a', 'b', 'c'];
    for (const title of titles) {
      const r = await createTask(base, { title });
      assert.equal(r.status, 201);
    }
    const res = await fetch(`${base}/tasks`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.pagination.total, 3);
    assert.equal(body.pagination.limit, 20);
    assert.equal(body.pagination.offset, 0);
    assert.deepEqual(body.data.map((t) => t.title), titles);
  });
});

test('GET /tasks paginates with limit and offset', async () => {
  await withServer(async (base) => {
    for (let i = 0; i < 5; i++) await createTask(base, { title: `t${i}` });
    const res = await fetch(`${base}/tasks?limit=2&offset=1`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.pagination.total, 5);
    assert.equal(body.pagination.limit, 2);
    assert.equal(body.pagination.offset, 1);
    assert.deepEqual(body.data.map((t) => t.title), ['t1', 't2']);
  });
});

test('GET /tasks clamps limit to the maximum', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks?limit=9999`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.pagination.limit, 100, 'clamped to MAX_LIMIT');
  });
});

test('PUT /tasks/:id fully replaces a task', async () => {
  await withServer(async (base) => {
    const created = await (await createTask(base, { title: 'old', priority: 'low' })).json();
    const res = await fetch(`${base}/tasks/${created.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'new', priority: 'high' }),
    });
    assert.equal(res.status, 200);
    const updated = await res.json();
    assert.equal(updated.id, created.id);
    assert.equal(updated.title, 'new');
    assert.equal(updated.priority, 'high');
    assert.equal(updated.createdAt, created.createdAt, 'createdAt preserved');
    assert.notEqual(updated.updatedAt, created.updatedAt, 'updatedAt advanced on change');
  });
});

test('PUT /tasks/:id is idempotent for identical bodies', async () => {
  await withServer(async (base) => {
    const created = await (await createTask(base, { title: 'x', priority: 'low' })).json();
    const body = JSON.stringify({ title: 'same', priority: 'high' });
    const opts = { method: 'PUT', headers: { 'content-type': 'application/json' }, body };
    const first = await (await fetch(`${base}/tasks/${created.id}`, opts)).json();
    const second = await (await fetch(`${base}/tasks/${created.id}`, opts)).json();
    assert.deepEqual(second, first, 'repeated identical PUT converges to same representation');
  });
});

test('DELETE /tasks/:id removes a task', async () => {
  await withServer(async (base) => {
    const created = await (await createTask(base, { title: 'delete me' })).json();
    const del = await fetch(`${base}/tasks/${created.id}`, { method: 'DELETE' });
    assert.equal(del.status, 204);
    const after = await fetch(`${base}/tasks/${created.id}`);
    assert.equal(after.status, 404);
  });
});

test('GET /health reports ok', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  });
});

// ---- Error paths -------------------------------------------------------

test('POST /tasks without a title fails validation (422)', async () => {
  await withServer(async (base) => {
    const res = await createTask(base, { priority: 'high' });
    assert.equal(res.status, 422);
    const body = await res.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.requestId, 'error carries a request id');
    assert.ok(body.error.details.some((d) => d.field === 'title'));
  });
});

test('POST /tasks with a blank title fails validation (422)', async () => {
  await withServer(async (base) => {
    const res = await createTask(base, { title: '   ' });
    assert.equal(res.status, 422);
    assert.equal((await res.json()).error.code, 'VALIDATION_ERROR');
  });
});

test('POST /tasks with an over-long title fails validation (422)', async () => {
  await withServer(async (base) => {
    const res = await createTask(base, { title: 'x'.repeat(201) });
    assert.equal(res.status, 422);
    const body = await res.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.details.some((d) => d.field === 'title'));
  });
});

test('POST /tasks with an invalid priority fails validation (422)', async () => {
  await withServer(async (base) => {
    const res = await createTask(base, { title: 'ok', priority: 'urgent' });
    assert.equal(res.status, 422);
    const body = await res.json();
    assert.ok(body.error.details.some((d) => d.field === 'priority'));
  });
});

test('POST /tasks with a non-object body fails validation (422)', async () => {
  await withServer(async (base) => {
    const res = await postRaw(base, '/tasks', JSON.stringify([1, 2, 3]));
    assert.equal(res.status, 422);
    assert.equal((await res.json()).error.code, 'VALIDATION_ERROR');
  });
});

test('POST /tasks with malformed JSON returns 400, no crash', async () => {
  await withServer(async (base) => {
    const res = await postRaw(base, '/tasks', '{ this is not json ');
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, 'MALFORMED_JSON');
    // Server must still be alive after a bad request.
    const ok = await createTask(base, { title: 'still alive' });
    assert.equal(ok.status, 201);
  });
});

test('POST /tasks with an empty body returns 400', async () => {
  await withServer(async (base) => {
    const res = await postRaw(base, '/tasks', '');
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'MALFORMED_JSON');
  });
});

test('POST /tasks with an oversized body returns 413', async () => {
  await withServer(async (base) => {
    const huge = JSON.stringify({ title: 'x'.repeat(64 * 1024) });
    const res = await postRaw(base, '/tasks', huge);
    assert.equal(res.status, 413);
    const body = await res.json();
    assert.equal(body.error.code, 'PAYLOAD_TOO_LARGE');
    // Still alive afterwards.
    const ok = await createTask(base, { title: 'survived' });
    assert.equal(ok.status, 201);
  });
});

test('GET /tasks with an invalid limit returns 400', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks?limit=abc`);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'INVALID_QUERY_PARAM');
  });
});

test('GET /tasks with a negative offset returns 400', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks?offset=-1`);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'INVALID_QUERY_PARAM');
  });
});

test('GET /tasks/:id for an unknown id returns 404', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks/does-not-exist`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error.code, 'NOT_FOUND');
  });
});

test('PUT /tasks/:id for an unknown id returns 404', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks/missing`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'x' }),
    });
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error.code, 'NOT_FOUND');
  });
});

test('PUT /tasks/:id with invalid data returns 422', async () => {
  await withServer(async (base) => {
    const created = await (await createTask(base, { title: 'ok' })).json();
    const res = await fetch(`${base}/tasks/${created.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ priority: 'high' }), // missing title
    });
    assert.equal(res.status, 422);
    assert.equal((await res.json()).error.code, 'VALIDATION_ERROR');
  });
});

test('DELETE /tasks/:id for an unknown id returns 404', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks/missing`, { method: 'DELETE' });
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error.code, 'NOT_FOUND');
  });
});

test('unsupported method on /tasks returns 405 with Allow header', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks`, { method: 'DELETE' });
    assert.equal(res.status, 405);
    const body = await res.json();
    assert.equal(body.error.code, 'METHOD_NOT_ALLOWED');
    assert.ok(res.headers.get('allow').includes('GET'));
    assert.ok(res.headers.get('allow').includes('POST'));
  });
});

test('unknown route returns 404', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/nope`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error.code, 'NOT_FOUND');
  });
});

test('malformed percent-encoding in the id path returns 400, no crash', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/tasks/%zz`);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'INVALID_ID');
    // Still serving afterwards.
    assert.equal((await fetch(`${base}/health`)).status, 200);
  });
});

test('a safe X-Request-Id is echoed back', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/health`, { headers: { 'x-request-id': 'corr-123' } });
    assert.equal(res.headers.get('x-request-id'), 'corr-123');
  });
});

test('an unsafe X-Request-Id is not reflected verbatim', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/health`, { headers: { 'x-request-id': 'bad id with space' } });
    assert.equal(res.status, 200);
    assert.notEqual(res.headers.get('x-request-id'), 'bad id with space');
    assert.ok(res.headers.get('x-request-id'), 'a generated id is present');
  });
});

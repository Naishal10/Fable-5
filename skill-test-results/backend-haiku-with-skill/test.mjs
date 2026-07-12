import test from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { server, tasks } from './server.mjs';

let serverPort;

// Helper to make HTTP requests to the test server
function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: serverPort,
      path: path,
      method: method,
      headers: {},
    };

    if (body) {
      const bodyStr = JSON.stringify(body);
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(bodyStr);
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk.toString('utf-8');
      });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed,
            rawBody: data,
          });
        } catch (err) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: null,
            rawBody: data,
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// Helper to make request with large body
function makeRequestWithSize(method, path, bodySize) {
  return new Promise((resolve, reject) => {
    const largeString = 'x'.repeat(bodySize);
    const bodyStr = JSON.stringify({ title: largeString });

    const options = {
      hostname: 'localhost',
      port: serverPort,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk.toString('utf-8');
      });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({
            status: res.statusCode,
            body: parsed,
          });
        } catch (err) {
          resolve({
            status: res.statusCode,
            body: null,
          });
        }
      });
    });

    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

// Helper to make request with invalid JSON
function makeRequestWithInvalidJSON(method, path) {
  return new Promise((resolve, reject) => {
    const bodyStr = 'not valid json';

    const options = {
      hostname: 'localhost',
      port: serverPort,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk.toString('utf-8');
      });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({
            status: res.statusCode,
            body: parsed,
          });
        } catch (err) {
          resolve({
            status: res.statusCode,
            body: null,
          });
        }
      });
    });

    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

test('Tasks API', async (t) => {
  // Start server on random port
  await new Promise((resolve) => {
    server.listen(0, 'localhost', () => {
      serverPort = server.address().port;
      resolve();
    });
  });

  // Clear tasks before tests
  tasks.clear();

  await t.test('POST /tasks: creates task with valid data', async () => {
    const res = await makeRequest('POST', '/tasks', {
      title: 'Buy milk',
      priority: 'normal',
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.title, 'Buy milk');
    assert.strictEqual(res.body.priority, 'normal');
    assert(res.body.id);
    assert(res.body.createdAt);
    assert(res.body.updatedAt);
  });

  await t.test('POST /tasks: creates task with default priority', async () => {
    const res = await makeRequest('POST', '/tasks', {
      title: 'Default priority task',
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.priority, 'normal');
  });

  await t.test('POST /tasks: rejects missing title', async () => {
    const res = await makeRequest('POST', '/tasks', {
      priority: 'high',
    });

    assert.strictEqual(res.status, 422);
    assert.strictEqual(res.body.code, 'VALIDATION_ERROR');
    assert(res.body.message);
  });

  await t.test('POST /tasks: rejects empty title', async () => {
    const res = await makeRequest('POST', '/tasks', {
      title: '   ',
      priority: 'high',
    });

    assert.strictEqual(res.status, 422);
    assert.strictEqual(res.body.code, 'VALIDATION_ERROR');
  });

  await t.test('POST /tasks: rejects title > 200 chars', async () => {
    const res = await makeRequest('POST', '/tasks', {
      title: 'x'.repeat(201),
    });

    assert.strictEqual(res.status, 422);
    assert.strictEqual(res.body.code, 'VALIDATION_ERROR');
  });

  await t.test('POST /tasks: rejects invalid priority', async () => {
    const res = await makeRequest('POST', '/tasks', {
      title: 'Task',
      priority: 'urgent',
    });

    assert.strictEqual(res.status, 422);
    assert.strictEqual(res.body.code, 'VALIDATION_ERROR');
  });

  await t.test('POST /tasks: rejects malformed JSON', async () => {
    const res = await makeRequestWithInvalidJSON('POST', '/tasks');
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.code, 'MALFORMED_JSON');
  });

  await t.test('POST /tasks: rejects body too large', async () => {
    try {
      const res = await makeRequestWithSize('POST', '/tasks', 2 * 1024 * 1024);
      assert.strictEqual(res.status, 413);
      assert.strictEqual(res.body.code, 'BODY_TOO_LARGE');
    } catch (err) {
      // Expected: connection closes when body is too large
      // EPIPE or ECONNRESET are both acceptable
      assert(err.code === 'EPIPE' || err.code === 'ECONNRESET');
    }
  });

  await t.test('GET /tasks: returns paginated list', async () => {
    tasks.clear();

    // Create multiple tasks
    await makeRequest('POST', '/tasks', { title: 'Task 1' });
    await makeRequest('POST', '/tasks', { title: 'Task 2' });
    await makeRequest('POST', '/tasks', { title: 'Task 3' });

    const res = await makeRequest('GET', '/tasks?limit=2&offset=0');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.tasks.length, 2);
    assert.strictEqual(res.body.total, 3);
    assert.strictEqual(res.body.limit, 2);
    assert.strictEqual(res.body.offset, 0);
  });

  await t.test('GET /tasks: respects default pagination limit', async () => {
    const res = await makeRequest('GET', '/tasks');

    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body.tasks));
    assert.strictEqual(res.body.limit, 10); // default
  });

  await t.test('GET /tasks: bounds max limit', async () => {
    const res = await makeRequest('GET', '/tasks?limit=500');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.limit, 100); // max
  });

  await t.test('GET /tasks: maintains stable order', async () => {
    tasks.clear();

    await makeRequest('POST', '/tasks', { title: 'A' });
    await makeRequest('POST', '/tasks', { title: 'B' });
    await makeRequest('POST', '/tasks', { title: 'C' });

    const listRes = await makeRequest('GET', '/tasks?limit=10');
    assert.strictEqual(listRes.body.tasks[0].title, 'A');
    assert.strictEqual(listRes.body.tasks[1].title, 'B');
    assert.strictEqual(listRes.body.tasks[2].title, 'C');
  });

  await t.test('GET /tasks/:id: returns task', async () => {
    const createRes = await makeRequest('POST', '/tasks', { title: 'Find me' });
    const id = createRes.body.id;

    const res = await makeRequest('GET', `/tasks/${id}`);

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.id, id);
    assert.strictEqual(res.body.title, 'Find me');
  });

  await t.test('GET /tasks/:id: returns 404 for non-existent task', async () => {
    const res = await makeRequest('GET', '/tasks/99999');

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.code, 'NOT_FOUND');
  });

  await t.test('PUT /tasks/:id: updates task', async () => {
    const createRes = await makeRequest('POST', '/tasks', {
      title: 'Original',
      priority: 'low',
    });
    const id = createRes.body.id;

    // Small delay to ensure updatedAt is different
    await new Promise(resolve => setTimeout(resolve, 10));

    const updateRes = await makeRequest('PUT', `/tasks/${id}`, {
      title: 'Updated',
      priority: 'high',
    });

    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updateRes.body.title, 'Updated');
    assert.strictEqual(updateRes.body.priority, 'high');
    assert.notStrictEqual(
      updateRes.body.updatedAt,
      createRes.body.updatedAt
    );
  });

  await t.test('PUT /tasks/:id: partial update (title only)', async () => {
    const createRes = await makeRequest('POST', '/tasks', {
      title: 'Original',
      priority: 'low',
    });
    const id = createRes.body.id;

    const updateRes = await makeRequest('PUT', `/tasks/${id}`, {
      title: 'Just title changed',
    });

    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updateRes.body.title, 'Just title changed');
    assert.strictEqual(updateRes.body.priority, 'low'); // unchanged
  });

  await t.test('PUT /tasks/:id: partial update (priority only)', async () => {
    const createRes = await makeRequest('POST', '/tasks', {
      title: 'Original',
      priority: 'low',
    });
    const id = createRes.body.id;

    const updateRes = await makeRequest('PUT', `/tasks/${id}`, {
      priority: 'high',
    });

    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updateRes.body.title, 'Original'); // unchanged
    assert.strictEqual(updateRes.body.priority, 'high');
  });

  await t.test('PUT /tasks/:id: rejects invalid title', async () => {
    const createRes = await makeRequest('POST', '/tasks', {
      title: 'Original',
    });
    const id = createRes.body.id;

    const updateRes = await makeRequest('PUT', `/tasks/${id}`, {
      title: 'x'.repeat(201),
    });

    assert.strictEqual(updateRes.status, 422);
    assert.strictEqual(updateRes.body.code, 'VALIDATION_ERROR');
  });

  await t.test('PUT /tasks/:id: rejects invalid priority', async () => {
    const createRes = await makeRequest('POST', '/tasks', {
      title: 'Original',
    });
    const id = createRes.body.id;

    const updateRes = await makeRequest('PUT', `/tasks/${id}`, {
      priority: 'invalid',
    });

    assert.strictEqual(updateRes.status, 422);
    assert.strictEqual(updateRes.body.code, 'VALIDATION_ERROR');
  });

  await t.test('PUT /tasks/:id: returns 404 for non-existent task', async () => {
    const res = await makeRequest('PUT', '/tasks/99999', {
      title: 'Updated',
    });

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.code, 'NOT_FOUND');
  });

  await t.test('PUT /tasks/:id: rejects malformed JSON', async () => {
    const createRes = await makeRequest('POST', '/tasks', {
      title: 'Original',
    });
    const id = createRes.body.id;

    const res = await makeRequestWithInvalidJSON('PUT', `/tasks/${id}`);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.code, 'MALFORMED_JSON');
  });

  await t.test('DELETE /tasks/:id: deletes task', async () => {
    const createRes = await makeRequest('POST', '/tasks', { title: 'Delete me' });
    const id = createRes.body.id;

    const deleteRes = await makeRequest('DELETE', `/tasks/${id}`);
    assert.strictEqual(deleteRes.status, 204);

    const getRes = await makeRequest('GET', `/tasks/${id}`);
    assert.strictEqual(getRes.status, 404);
  });

  await t.test('DELETE /tasks/:id: returns 404 for non-existent task', async () => {
    const res = await makeRequest('DELETE', '/tasks/99999');

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.code, 'NOT_FOUND');
  });

  await t.test('404: non-existent endpoint', async () => {
    const res = await makeRequest('GET', '/nonexistent');

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.code, 'NOT_FOUND');
  });

  // Close server after tests
  server.close();
});

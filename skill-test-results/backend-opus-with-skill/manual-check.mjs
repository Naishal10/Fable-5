// Manual smoke check: boots the real server.mjs CLI as a child process and
// exercises it over real HTTP with fetch. Not part of `node --test`.

import { spawn } from 'node:child_process';
import { once } from 'node:events';

const PORT = process.env.PORT || '3457';
const child = spawn(process.execPath, ['server.mjs'], {
  env: { ...process.env, PORT, HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'inherit'],
});

// Wait for the "listening" line before sending traffic.
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('server did not start in time')), 5000);
  child.stdout.on('data', (buf) => {
    if (buf.toString().includes('listening')) { clearTimeout(t); resolve(); }
  });
  child.on('exit', (code) => reject(new Error(`server exited early: ${code}`)));
});

const base = `http://127.0.0.1:${PORT}`;
const log = (label, v) => console.log(label, JSON.stringify(v));

try {
  // 1. Create
  const createRes = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'ship the API', priority: 'high' }),
  });
  const created = await createRes.json();
  log(`POST   /tasks            -> ${createRes.status} Location=${createRes.headers.get('location')}`, created);

  // 2. List
  const listRes = await fetch(`${base}/tasks?limit=10`);
  log(`GET    /tasks?limit=10   -> ${listRes.status}`, await listRes.json());

  // 3. Fetch one
  const getRes = await fetch(`${base}/tasks/${created.id}`);
  log(`GET    /tasks/${created.id} -> ${getRes.status}`, await getRes.json());

  // 4. Full update
  const putRes = await fetch(`${base}/tasks/${created.id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'ship it', priority: 'normal' }),
  });
  log(`PUT    /tasks/:id        -> ${putRes.status}`, await putRes.json());

  // 5. Validation failure
  const badRes = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ priority: 'nope' }),
  });
  log(`POST   /tasks (invalid)  -> ${badRes.status}`, await badRes.json());

  // 6. Malformed JSON
  const malformedRes = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{ broken',
  });
  log(`POST   /tasks (bad json) -> ${malformedRes.status}`, await malformedRes.json());

  // 7. Delete then confirm gone
  const delRes = await fetch(`${base}/tasks/${created.id}`, { method: 'DELETE' });
  console.log(`DELETE /tasks/:id        -> ${delRes.status}`);
  const goneRes = await fetch(`${base}/tasks/${created.id}`);
  log(`GET    /tasks/:id (gone) -> ${goneRes.status}`, await goneRes.json());
} finally {
  child.kill('SIGINT');
  await once(child, 'exit');
}

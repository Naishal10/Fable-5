import http from 'node:http';
import { URL } from 'node:url';

const MAX_BODY_SIZE = 1024 * 1024; // 1MB
const MAX_PAGINATION_LIMIT = 100;
const DEFAULT_PAGINATION_LIMIT = 10;

// In-memory store
const tasks = new Map();
let taskIdCounter = 0;

// Error response helper
function sendError(res, statusCode, code, message, details = {}) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    code,
    message,
    ...(Object.keys(details).length > 0 && { details }),
  }));
}

// Success response helper
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Parse JSON body with size limit
async function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_SIZE) {
        req.destroy();
        reject({ code: 'BODY_TOO_LARGE', status: 413, message: 'Request body too large' });
      }
      body += chunk.toString('utf-8');
    });

    req.on('end', () => {
      if (body === '') {
        resolve(null);
      } else {
        try {
          resolve(JSON.parse(body));
        } catch (err) {
          reject({ code: 'MALFORMED_JSON', status: 400, message: 'Invalid JSON in request body' });
        }
      }
    });

    req.on('error', (err) => {
      reject({ code: 'REQUEST_ERROR', status: 400, message: 'Error reading request body' });
    });
  });
}

// Validate task title
function validateTitle(title) {
  if (typeof title !== 'string') {
    return { valid: false, message: 'Title must be a string' };
  }
  if (title.trim().length === 0) {
    return { valid: false, message: 'Title cannot be empty' };
  }
  if (title.length > 200) {
    return { valid: false, message: 'Title must be 1-200 characters' };
  }
  return { valid: true };
}

// Validate task priority
function validatePriority(priority) {
  if (priority !== undefined && !['low', 'normal', 'high'].includes(priority)) {
    return { valid: false, message: 'Priority must be one of: low, normal, high' };
  }
  return { valid: true };
}

// Create a new task
function createTask(title, priority = 'normal') {
  const id = `${++taskIdCounter}`;
  const task = {
    id,
    title,
    priority,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.set(id, task);
  return task;
}

// Route handlers
async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  const method = req.method;

  try {
    // POST /tasks
    if (method === 'POST' && pathname === '/tasks') {
      const body = await parseBody(req);

      if (!body || typeof body !== 'object') {
        return sendError(res, 400, 'MALFORMED_JSON', 'Request body must be a JSON object');
      }

      const { title, priority } = body;

      // Validate title
      const titleValidation = validateTitle(title);
      if (!titleValidation.valid) {
        return sendError(res, 422, 'VALIDATION_ERROR', titleValidation.message);
      }

      // Validate priority
      const priorityValidation = validatePriority(priority);
      if (!priorityValidation.valid) {
        return sendError(res, 422, 'VALIDATION_ERROR', priorityValidation.message);
      }

      const task = createTask(title, priority);
      return sendJSON(res, 201, task);
    }

    // GET /tasks
    if (method === 'GET' && pathname === '/tasks') {
      const limit = Math.min(
        Math.max(1, parseInt(url.searchParams.get('limit')) || DEFAULT_PAGINATION_LIMIT),
        MAX_PAGINATION_LIMIT
      );
      const offset = Math.max(0, parseInt(url.searchParams.get('offset')) || 0);

      // Get tasks in stable order (by id, which is insertion order)
      const allTasks = Array.from(tasks.values())
        .sort((a, b) => parseInt(a.id) - parseInt(b.id));

      const paginatedTasks = allTasks.slice(offset, offset + limit);

      return sendJSON(res, 200, {
        tasks: paginatedTasks,
        total: allTasks.length,
        limit,
        offset,
      });
    }

    // GET /tasks/:id
    const taskIdMatch = pathname.match(/^\/tasks\/(.+)$/);
    if (method === 'GET' && taskIdMatch) {
      const id = taskIdMatch[1];
      const task = tasks.get(id);

      if (!task) {
        return sendError(res, 404, 'NOT_FOUND', `Task with id ${id} not found`);
      }

      return sendJSON(res, 200, task);
    }

    // PUT /tasks/:id
    if (method === 'PUT' && taskIdMatch) {
      const id = taskIdMatch[1];
      const task = tasks.get(id);

      if (!task) {
        return sendError(res, 404, 'NOT_FOUND', `Task with id ${id} not found`);
      }

      const body = await parseBody(req);

      if (!body || typeof body !== 'object') {
        return sendError(res, 400, 'MALFORMED_JSON', 'Request body must be a JSON object');
      }

      const { title, priority } = body;

      // Validate title if provided
      if (title !== undefined) {
        const titleValidation = validateTitle(title);
        if (!titleValidation.valid) {
          return sendError(res, 422, 'VALIDATION_ERROR', titleValidation.message);
        }
      }

      // Validate priority if provided
      if (priority !== undefined) {
        const priorityValidation = validatePriority(priority);
        if (!priorityValidation.valid) {
          return sendError(res, 422, 'VALIDATION_ERROR', priorityValidation.message);
        }
      }

      // Update task
      if (title !== undefined) task.title = title;
      if (priority !== undefined) task.priority = priority;
      task.updatedAt = new Date().toISOString();

      return sendJSON(res, 200, task);
    }

    // DELETE /tasks/:id
    if (method === 'DELETE' && taskIdMatch) {
      const id = taskIdMatch[1];
      const task = tasks.get(id);

      if (!task) {
        return sendError(res, 404, 'NOT_FOUND', `Task with id ${id} not found`);
      }

      tasks.delete(id);
      return sendJSON(res, 204, null);
    }

    // 404
    sendError(res, 404, 'NOT_FOUND', 'Endpoint not found');

  } catch (err) {
    if (err.code === 'BODY_TOO_LARGE') {
      return sendError(res, err.status, err.code, err.message);
    }
    if (err.code === 'MALFORMED_JSON') {
      return sendError(res, err.status, err.code, err.message);
    }
    if (err.code === 'REQUEST_ERROR') {
      return sendError(res, err.status, err.code, err.message);
    }
    // Unexpected error
    console.error('Unexpected error:', err);
    sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected error occurred');
  }
}

const server = http.createServer(handleRequest);

// Export for testing
export { server, tasks };

// Start server if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 3000;
  server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

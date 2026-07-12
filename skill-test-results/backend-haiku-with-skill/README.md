# Tasks REST API

A minimal tasks API built with Node.js built-ins only (no npm dependencies).

## Setup

No setup required. The API uses only Node.js built-in modules.

## Running Tests

```bash
node --test test.mjs
```

This will start the test suite which creates an in-process server and runs all integration tests including happy paths and error cases.

## Running the Server

To run the server standalone on port 3000:

```bash
node server.mjs
```

Or specify a custom port:

```bash
PORT=8080 node server.mjs
```

## API Endpoints

### POST /tasks
Create a new task.

Request body:
```json
{
  "title": "Task description",
  "priority": "normal"
}
```

- `title` (required): string, 1-200 characters
- `priority` (optional): one of `low`, `normal`, `high`. Defaults to `normal`.

Response (201):
```json
{
  "id": "1",
  "title": "Task description",
  "priority": "normal",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### GET /tasks
List all tasks with pagination.

Query parameters:
- `limit` (optional): number of tasks per page, max 100, default 10
- `offset` (optional): number of tasks to skip, default 0

Response (200):
```json
{
  "tasks": [
    {
      "id": "1",
      "title": "Task description",
      "priority": "normal",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

### GET /tasks/:id
Get a specific task by ID.

Response (200):
```json
{
  "id": "1",
  "title": "Task description",
  "priority": "normal",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### PUT /tasks/:id
Update a task (full or partial update).

Request body:
```json
{
  "title": "Updated description",
  "priority": "high"
}
```

Both fields are optional. Only provided fields are updated.

Response (200):
```json
{
  "id": "1",
  "title": "Updated description",
  "priority": "high",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:01.000Z"
}
```

### DELETE /tasks/:id
Delete a task.

Response (204): No content

## Error Responses

All error responses have the format:
```json
{
  "code": "ERROR_CODE",
  "message": "Human-readable error message",
  "details": {}
}
```

Status codes:
- `400`: Malformed JSON or invalid request
- `404`: Task not found
- `413`: Request body too large (max 1MB)
- `422`: Validation error (e.g., invalid title or priority)
- `500`: Internal server error

Common error codes:
- `MALFORMED_JSON`: Request body is not valid JSON
- `VALIDATION_ERROR`: Required fields missing or invalid
- `NOT_FOUND`: Task does not exist
- `BODY_TOO_LARGE`: Request body exceeds 1MB limit

## Testing

The test suite (`test.mjs`) covers:

**Happy paths:**
- Creating tasks with and without optional fields
- Listing tasks with pagination
- Retrieving individual tasks
- Updating tasks (full and partial updates)
- Deleting tasks

**Error paths:**
- Missing required fields
- Invalid field values
- Malformed JSON in request body
- Oversized request bodies
- Non-existent tasks (404)
- Invalid pagination parameters

Run tests with: `node --test test.mjs`

## Example Usage

Once the server is running on port 3000:

```bash
# Create a task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy milk", "priority": "high"}'

# List tasks
curl http://localhost:3000/tasks?limit=10&offset=0

# Get a task
curl http://localhost:3000/tasks/1

# Update a task
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy milk and bread"}'

# Delete a task
curl -X DELETE http://localhost:3000/tasks/1
```

# DevRooms

DevRooms is a React and Express prototype for hosting authenticated, real-time coding sessions. It provides a session dashboard, a Monaco-based code panel, a shared Tldraw canvas, a problem-description panel, presence awareness, and basic room lifecycle management backed by MongoDB.

This README describes the repository as it currently works, not as a finished coding-platform product. Several UI features are simulated and some dependencies or integrations advertised by the older documentation are not implemented.

## Technology

- React 19 and Vite
- Material UI and custom CSS
- Monaco Editor
- Tldraw
- Yjs and Hocuspocus
- Express and `crossws` (Node.js WebSocket adapter)
- MongoDB and Mongoose
- JWT cookies and bcrypt
- Zod request validation

## Implemented Features

### Accounts

- Sign-up and login forms
- Password hashing with bcrypt cost 12; passwords must be at least 15 characters and no more than 72 UTF-8 bytes
- Seven-day HS256 JWT sessions stored in an HttpOnly, SameSite=Strict cookie (`Secure` in production)
- Session restoration through `/api/profile`
- Logout increments the user's token version, revoking existing JWTs and active room sockets
- Authentication reloads the user record on every request and excludes the password hash by default
- Profile display-name and avatar updates
- Login rate limiting by IP and normalized email, with progressive delay for failed attempts; signup is rate limited by IP
- Login performs a dummy bcrypt comparison for unknown email addresses and returns the same invalid-credentials response
- Origin/referer checks for state-changing requests
- Room-scoped host/student roles; signup cannot assign privileged roles

### Room Dashboard

- Create a named room
- Join a room by room ID
- List rooms
- Poll the room list every eight seconds
- Mark rooms as finished or soft-delete them
- Restrict deletion and host-only actions to the room host
- Copy the active room ID from the session header

### Coding Session

- Determine whether the current user is the room host
- Create Yjs presence awareness for display names, avatars, and colors
- Show the number of other connected users to the host
- Synchronize the problem statement and two sample test-case fields through a Yjs map
- Allow only the host to edit and push problem-description updates
- Render a shared Tldraw canvas with a custom Yjs record bridge
- Provide language selection for JavaScript, TypeScript, Python, Java, and C++
- Provide resizable workspace panes
- End the session as host or leave as a participant

### Room Lifecycle

- A host's leave action sets the room to `finished` and closes room WebSockets
- Deleting a room soft-deletes it and closes room WebSockets
- A room with no active WebSocket clients gets a three-minute termination timer
- Reconnecting cancels the pending inactivity timer
- The `/yjs` WebSocket handshake requires an allowed `Origin`; authentication and database errors fail closed
- An authenticated room-ticket request records membership and issues a room-scoped, single-use ticket that expires after 45 seconds
- Hocuspocus authenticates each room connection with the ticket; host/student authority is re-derived from the room and current user
- Students can read shared Yjs state but Hocuspocus rejects their document writes
- Yjs document snapshots survive Hocuspocus document unloads while the server process remains running

## Current Limitations

The following items are not production-ready or are simulated only:

| Area                          | Current behavior                                                                                                                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code execution                | Run and Submit use `setTimeout` and randomly generated pass/fail results. They do not execute code or evaluate test cases.                                                    |
| AI review                     | The AI Review button displays hard-coded text after a delay. It does not call an AI service or inspect the editor.                                                            |
| Monaco sharing                | The Monaco editor displays static starter code. It is not bound to a Yjs `Y.Text` or synchronized between users. Language changes replace the static snippet.                 |
| Test cases                    | The sample inputs and outputs are not used by an evaluator.                                                                                                                   |
| Canvas persistence            | Canvas records are bridged through Yjs while the room is live, but MongoDB does not store the canvas or produce PDF exports.                                                  |
| Room descriptions             | Problem description and test cases are synchronized through Yjs, but are not stored in MongoDB in the problem route.                                                          |
| `POST /rooms/:roomId/problem` | The route exists and can update MongoDB, but the frontend currently pushes description data only through Yjs.                                                                 |
| Role model                    | Host/student authority is scoped to each room and derived from its `hostId`; participants are recorded when a room ticket is issued.                                           |
| Signup enumeration            | Duplicate email addresses return a specific conflict response; email verification is not configured for this project.                                                         |
| Password recovery             | Password change and password-reset flows are not implemented.                                                                                                                 |
| Presence                      | Presence is Yjs awareness only. Room membership is stored in MongoDB, but live presence is not persisted.                                                                      |
| Profile avatars               | Avatar files are converted to Base64 in the browser and stored directly in MongoDB. There is no file-size limit or remote object-storage upload.                              |
| Spline scene                  | The login page loads the updated Spline scene through the remote viewer CDN. It requires internet access and is unrelated to application collaboration.                       |
| Tests                         | `npm test` covers room-ticket validation, origin checks, Hocuspocus read-only authorization, and progressive login throttling.                                             |
| Docker                        | There is no Dockerfile or docker-compose configuration, and no Dockerized code execution.                                                                                     |
| PDF export                    | PDF generation and MongoDB export are not implemented.                                                                                                                        |
| AI backend                    | There is no AI endpoint or API-key configuration.                                                                                                                             |

## Architecture

### Frontend

The top-level `App` component owns authentication state and switches between:

1. the login/sign-up page,
2. `RoomDashboard`, or
3. `CodingRoom` for the active room.

`YjsContext` creates a Yjs document and Hocuspocus provider for the active room. It fetches a fresh room ticket for authentication and publishes awareness state for names and avatars. `CodingRoom` fetches the room, determines host status, and renders the editor, Tldraw canvas, description fields, and output panel.

### Backend

The Express server owns:

- account and profile routes,
- room CRUD and lifecycle routes,
- MongoDB connections,
- the Hocuspocus Yjs WebSocket server and room-ticket authentication,
- in-memory Yjs document snapshots and single-use ticket tracking,
- a dynamic port fallback,
- inactivity termination timers.

The room routes are mounted at `/api/rooms`; authentication routes are mounted directly under `/api`.

## API Overview

| Method   | Route                        | Authentication | Purpose                          |
| -------- | ---------------------------- | -------------- | -------------------------------- |
| `POST`   | `/api/signup`                | No             | Create an account                |
| `POST`   | `/api/login`                 | No             | Log in and set the JWT cookie    |
| `POST`   | `/api/logout`                | Yes            | Revoke all JWT sessions and clear the cookie |
| `GET`    | `/api/profile`               | Yes            | Restore the current profile      |
| `PUT`    | `/api/profile`               | Yes            | Update display name/avatar       |
| `GET`    | `/api/rooms`                 | Yes            | List non-deleted rooms           |
| `POST`   | `/api/rooms`                 | Yes            | Create a room                    |
| `GET`    | `/api/rooms/:roomId`         | Yes            | Get room details and host status |
| `POST`   | `/api/rooms/:roomId/ticket`  | Yes            | Join a room and issue a short-lived WebSocket ticket |
| `POST`   | `/api/rooms/:roomId/problem` | Host           | Push a problem through MongoDB   |
| `POST`   | `/api/rooms/:roomId/leave`   | Yes            | Leave or terminate a room        |
| `DELETE` | `/api/rooms/:roomId`         | Host           | Soft-delete a room               |
| `GET`    | `/api/health`                | No             | Health check                     |

## Requirements

- Node.js 22 or newer (required by Hocuspocus 4)
- npm
- MongoDB running locally or a reachable MongoDB URI
- A modern browser

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the repository root:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devrooms
JWT_SECRET=generate-at-least-32-random-bytes
NODE_ENV=development
CLIENT_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
TRUST_PROXY_HOPS=0
VITE_SERVER_BASE_URL=http://localhost:5000
```

Replace the `JWT_SECRET` placeholder with output from `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. `JWT_SECRET` and `MONGODB_URI` are mandatory. The server exits if the JWT secret is shorter than 32 bytes or either variable is absent. Generate a unique random secret for each environment. `CLIENT_ORIGINS` is a comma-separated origin allowlist; `TRUST_PROXY_HOPS` must match the number of trusted reverse-proxy hops (leave it at `0` when the server is directly exposed).

`VITE_SERVER_BASE_URL` tells the browser where to connect to the Express and WebSocket server. The room-ticket request uses the frontend's same-origin `/api` path so the Strict auth cookie can be sent; deployments with separate frontend and backend hosts should reverse-proxy `/api` through the frontend origin and allow the frontend's origin in `CLIENT_ORIGINS`.

### 3. Start MongoDB

Start a local MongoDB instance or configure `MONGODB_URI` for MongoDB Atlas or another provider.

### 4. Start the backend

```bash
npm run server
```

The server normally starts on `PORT`, but searches upward for an available port if that port is occupied. In that case, update `VITE_SERVER_BASE_URL` and restart Vite. The frontend proxy and dynamic-backend-port behavior are not automatically coordinated.

### 5. Start the frontend

```bash
npm run dev
```

Open `http://localhost:5173`.

## Running a Room

1. Register or sign in.
2. Create a room on the dashboard.
3. Share the room ID or ask another authenticated user to find the room in the list.
4. Joining issues a single-use, short-lived ticket and records the participant in the room.
5. Use the copy control in the session header to copy the room ID.
6. The creator is the host. They can edit and push the problem description; students receive read-only Yjs document access.
7. Select a language, run the editor UI, inspect the generated output panel, or open the Tldraw canvas.
8. Host leave/end-session closes the room. Participant leave removes only that participant's local session.

## Validation Status

The frontend production build and focused security tests pass.

`npm run lint` currently reports:

- an unused `loading` prop in `ProfileModal`
- a React Fast Refresh export warning in `DevroomCard`
- a hook cleanup warning in `CodingRoom`

`npm test` runs the focused security tests.

## Authentication and WebSocket Security

- `JWT_SECRET` must be at least 32 bytes. JWTs are signed and verified with HS256 explicitly.
- Login and signup normalize email addresses. Login failures use a generic response; duplicate-email signup responses remain distinguishable because email verification is not configured.
- The browser session cookie is HttpOnly and SameSite=Strict, and is Secure in production. Do not return or store the session JWT in frontend code.
- The `tokenVersion` stored on each user is included in JWTs and checked against the database. Logging out increments it and closes that user's active room sockets.
- The `/api/rooms` listing is authenticated. Ticket issuance is also authenticated, rejects missing/finished rooms, records the participant, derives the room role from `hostId`, and returns a short-lived single-use ticket.
- WebSocket upgrades are accepted only at `/yjs` and only from an origin in `CLIENT_ORIGINS`. Hocuspocus verifies the ticket, current user/token version, room, and participant membership; failures, including database errors, reject the connection.
- Host connections are read-write; student connections are read-only at the Hocuspocus message receiver. A role supplied by the browser is never trusted.
- Login throttling keys attempts by IP and email; progressive delays are tracked per email. Both mechanisms use in-memory state and are local to one process.

## Dependency Audit

The lockfile was updated with non-breaking fixes using `npm audit fix`, and bcrypt was upgraded to version 6 without changing the bcrypt algorithm or cost. At the time of this update, `npm audit` reports 31 findings overall (3 moderate, 26 high, 2 critical) and 29 in production dependencies (1 moderate, 26 high, 2 critical). The remaining findings need deliberate compatibility work:

- The MongoDB driver used by Mongoose 8 has critical advisories; npm offers Mongoose 9 as the fix.
- Monaco 0.55.1 has an advisory; Monaco 0.58 is incompatible with the current editor-worker imports, so upgrade only alongside a worker-import migration.
- Transitive Tiptap dependencies also remain in the audit report.

Review and test the Mongoose and Monaco upgrades before applying them. Re-run `npm audit` because advisory counts change as the registry is updated.

## Known Operational Risks

- The default origin allowlist is for local development; set `CLIENT_ORIGINS` for each deployment.
- The login limiter is in-memory and must be shared or replaced when running multiple server processes.
- Vite proxies `/api` to port 5000 but does not proxy `/yjs`.
- A separate frontend/backend deployment must keep the authenticated `/api` request same-origin (for example, with a reverse proxy) to preserve the Strict cookie; the WebSocket itself may use the backend host.
- Room and WebSocket coordination assumes one server process. Yjs state, awareness, and inactivity timers are in memory and are not shared across multiple server instances.
- Yjs snapshots are held in memory only, not MongoDB. A room loses shared document state if the server process restarts; awareness and inactivity timers are also process-local.
- The canvas bridge mutates Yjs records and does not implement conflict-safe record-deletion checks beyond the visible Tldraw listener.
- Base64 profile avatars can quickly grow the MongoDB document.
- No HTTPS, deployment reverse-proxy, MongoDB migration, seed script, or CI configuration is included.
- The external Spline and Font Awesome assets require network access.

## Suggested Improvements

1. Implement server-side code execution in isolated containers or a dedicated judge service.
2. Bind Monaco to `Y.Text` with `y-monaco` and synchronize language selection.
3. Add test-case storage and a real execution/result API.
4. Add an AI review endpoint with provider configuration and server-side secrets.
5. Persist Yjs data or a room snapshot to MongoDB.
6. Fix Vite and backend port coordination with a stable backend URL and `/yjs` proxy.
7. Replace direct Base64 avatar storage with object storage or an image-size limit.
8. Add integration tests for HTTP authentication, room authorization, Yjs synchronization, and room termination.
9. Fix the current lint errors and the cleanup ref warning.

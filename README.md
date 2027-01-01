# DevRooms

DevRooms is a real-time collaborative development environment for teachers and students.
It combines room-based access, a shared Monaco editor, a collaborative whiteboard,
problem statements, code execution, audio/video communication, session artifacts,
and profile management in a React and Node.js application.

## What DevRooms Achieves

- Creates and joins protected or public coding rooms.
- Separates teacher and student permissions for room access and collaboration.
- Synchronizes code, problem descriptions, test cases, and canvas state in real time.
- Executes JavaScript, Python, C++, and Java code through a local runner service.
- Supports multi-participant audio and video with mediasoup and Socket.IO.
- Saves problem, code, and canvas artifacts when a session ends.
- Generates PDF session reports and downloadable session files.
- Protects authentication, room tickets, WebSocket upgrades, and state-changing API requests.
- Shows active and ended rooms, participant counts, and host-only controls.

## Core Features

### Accounts and Profiles

- Sign-up and login with bcrypt password hashing.
- Secure HttpOnly JWT cookies with session token revocation.
- Profile display name and avatar updates.
- Login and signup rate limiting.
- Origin and referer checks for authenticated state changes.

### Collaborative Rooms

- Create rooms with optional passwords.
- Join rooms using a room ID and password.
- Teacher, host, and student role handling.
- Host controls for ending, deleting, and kicking participants.
- Optional student canvas-writing permission.
- Automatic room termination after inactivity.
- Short-lived, single-use WebSocket tickets.

### Coding Workspace

- Monaco editor synchronized with Yjs.
- JavaScript, TypeScript, Python, Java, and C++ starter templates.
- Shared problem and test-case fields.
- Resizable code, description, canvas, and media panels.
- Run and submit actions through the local execution runner.
- Test pass/fail and execution output feed.
- AI review integration where configured.

### Collaboration and Media

- Hocuspocus WebSocket document synchronization.
- Yjs presence awareness for connected participants.
- Shared Tldraw canvas with live add, update, and delete synchronization.
- Mediasoup routers, WebRTC transports, and room-scoped audio/video streams.
- Microphone and camera controls.

### Session Artifacts

- Problem description, final code, and canvas state are collected when a room ends.
- Session artifacts can be downloaded from the API.
- PDF generation is available for finished sessions.
- Finished-room cleanup removes old session data and generated files.

## Technology

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite |
| UI | Material UI, Lucide, custom CSS |
| Editor | Monaco, y-monaco |
| Collaboration | Yjs, Hocuspocus |
| Whiteboard | Tldraw |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, secure cookies |
| Real-time media | mediasoup, mediasoup-client, Socket.IO |
| Code runner | Express runner with Node.js, Python, g++, and javac |
| Validation | Zod |

## Project Structure

```text
src/
  components/       Dashboard and coding-room interfaces
  hooks/            Mediasoup media integration
  providers/        Yjs collaboration context
server/
  middleware/       Authentication and rate limiting
  models/           MongoDB room and user schemas
  routes/           Authentication and room APIs
  mediasoup.js      Media SFU integration
  server.js         Express, Hocuspocus, and WebSocket server
runner/
  server.js         Local code execution service
```

## Requirements

- Node.js 22 or newer
- npm
- MongoDB
- A modern browser
- Optional local runtimes for code execution: Node.js, Python 3, g++, and javac

## Environment

Create a `.env` file in the repository root:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devrooms
JWT_SECRET=replace-with-at-least-32-random-bytes
NODE_ENV=development
CLIENT_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
TRUST_PROXY_HOPS=0
VITE_SERVER_BASE_URL=http://localhost:5000
GOOGLE_GENAI_API_KEY=optional-ai-review-api-key
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Setup

Install dependencies:

```bash
npm install
cd runner
npm install
cd ..
```

Start MongoDB, then run the backend and frontend:

```bash
npm run server
npm run dev
```

Open `http://localhost:5173`.

Start the optional code runner in another terminal:

```bash
cd runner
node server.js
```

The runner listens on port `4000`.

## Running a Session

1. Register or sign in.
2. Create a public or password-protected room.
3. Share the room ID with participants.
4. Join the room and select the media, editor, canvas, or description workspace.
5. The creator acts as the teacher and can control session permissions and termination.
6. Run or submit code through the local runner.
7. End the session to collect its artifacts.

## API Overview

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/signup` | Create an account |
| `POST` | `/api/login` | Authenticate and set the session cookie |
| `POST` | `/api/logout` | Revoke the session |
| `GET` | `/api/profile` | Restore the authenticated profile |
| `PUT` | `/api/profile` | Update profile information |
| `GET` | `/api/rooms` | List available rooms |
| `POST` | `/api/rooms` | Create a room |
| `GET` | `/api/rooms/:roomId` | Get room details |
| `POST` | `/api/rooms/:roomId/ticket` | Issue a room WebSocket ticket |
| `POST` | `/api/rooms/:roomId/leave` | Leave or end a room |
| `DELETE` | `/api/rooms/:roomId` | Soft-delete a room |
| `GET` | `/api/rooms/:roomId/artifacts/:type` | Download a session artifact |

## Validation

```bash
npm run build
npm run lint
npm test
```

## Current Platform Boundaries

- Yjs snapshots are process-local and are not persisted to MongoDB.
- Room coordination is designed for a single application-server process.
- The local runner executes code on the host and should be isolated before deployment.
- Media ports and network addresses must be configured for hosted environments.
- PDF and artifact storage are local unless the storage implementation is replaced.
- External AI and browser assets require appropriate configuration and network access.

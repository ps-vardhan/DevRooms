# DevRooms

A real-time collaborative coding and teaching environment built with React, Node.js, Yjs, Tldraw, and Mediasoup.

DevRooms lets teachers and students collaborate in shared rooms with a synchronized Monaco code editor, an interactive whiteboard, live audio/video, local code execution, and downloadable session PDFs.

## Features

- **Real-Time Code Editor** — Collaborative Monaco editor powered by Yjs and Hocuspocus with support for JavaScript, TypeScript, Python, Java, and C++.
- **Interactive Whiteboard** — Shared Tldraw canvas with live drawing sync and host-controlled student write permissions.
- **Audio & Video** — Multi-participant WebRTC media rooms using Mediasoup and Socket.IO.
- **Local Code Runner** — Execute and test code against problem test cases via the included runner service.
- **Session History & PDFs** — Automatically captures canvas and editor snapshots as downloadable PDFs when a session ends, with automatic cleanup of expired sessions.
- **Role-Based Rooms & Auth** — Public or password-protected rooms, teacher/student permissions, HttpOnly JWT cookie auth, and rate-limited endpoints.

## Tech Stack

- **Frontend:** React 19, Vite, Material UI, Lucide Icons, Monaco Editor, Tldraw, `jspdf`, `html2canvas`
- **Collaboration & Media:** Yjs, Hocuspocus, Socket.IO, Mediasoup
- **Backend:** Node.js, Express, MongoDB, Mongoose, Zod, bcrypt, JWT
- **Code Runner:** Express service supporting Node.js, Python 3, `g++`, and `javac`

## Prerequisites

- **Node.js** 22+
- **MongoDB** (local or remote instance)
- **Optional (for code execution):** Python 3, `g++`, and `javac` installed on your `PATH`

## Getting Started

### 1. Install dependencies

```bash
npm install
cd runner
npm install
cd ..
```

### 2. Configure environment variables

Create a `.env` file in the project root:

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

You can generate a secure `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Run the application

Start MongoDB, then run the backend and frontend in separate terminals:

```bash
# Terminal 1: Backend server
npm run server

# Terminal 2: Frontend dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

To enable code execution, start the local runner in a third terminal:

```bash
cd runner
node server.js
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server` | Start the Express/Hocuspocus backend with nodemon |
| `npm run build` | Build the frontend for production |
| `npm run lint` | Run ESLint across the project |
| `npm test` | Run backend security tests |

## Project Structure

```text
DevRooms/
├── src/
│   ├── components/     # Dashboard, CodingRoom, Editor, Canvas, and Media UI
│   ├── hooks/          # Custom hooks (e.g., useMediasoup)
│   └── providers/      # Yjs collaboration provider
├── server/
│   ├── middleware/     # Auth and rate-limiting middleware
│   ├── models/         # Mongoose User and Room schemas
│   ├── routes/         # Auth and room API routes
│   ├── mediasoup.js    # Mediasoup SFU setup
│   └── server.js       # Express, Hocuspocus, and Socket.IO server
└── runner/
    └── server.js       # Local code execution service (port 4000)
```

# 🗂️ TaskFlow

A full-stack team task management app — boards, tasks, real-time updates, file attachments, and role-based permissions — built with a custom Node.js/Express/MongoDB backend and a React frontend, with Socket.io powering live collaboration and Cloudinary handling file uploads.

## 🔗 Live Demo
https://task-flow-opal-psi.vercel.app/

## 🔌 Backend API
https://taskflow-vllj.onrender.com/api

## 📱 LinkedIn Post
[View the full TaskFlow demo walkthrough](https://lnkd.in/p/dZFzgA9d)

## ✨ Features

- **Full auth flow** — signup, login, and protected page access, all backed by MongoDB
- **Password security** — passwords are hashed with bcrypt before being stored, never saved in plain text
- **JWT-based sessions** — a signed token is issued on login and required for any protected request
- **Role-based permissions** — Admins have full visibility and control across every board in the workspace; Members can only manage boards they own or belong to, enforced on both the frontend UI and the backend API
- **Full CRUD on Boards and Tasks** — two related resources persisted in MongoDB, with Tasks belonging to Boards
- **Kanban-style board view** — tasks organized into To Do, In Progress, and Done columns
- **Real-time collaboration** — Socket.io pushes live task updates to every teammate viewing the same board, with toast notifications, no refresh needed
- **File attachments** — task attachments uploaded directly to Cloudinary via Multer
- **Interactive dashboard** — recharts-powered pie chart (tasks by status) and bar chart (tasks by priority), plus stat cards for total, completed, and overdue tasks
- **Client + server validation** — required fields, due dates that must be in the future, and consistent error messages on both ends
- **Loading, error, and empty states** — every list-fetching view handles all three conditions explicitly, not just the happy path
- **Admin panel** — a dedicated view for admins to see and delete any board across the whole workspace
- **Clean error handling** — invalid credentials, permission errors, or server issues surface as clear, human-readable toast messages
- **Professional, responsive UI** — dark-themed, card-based layout built with Tailwind CSS v4
- **10+ automated tests** across backend and frontend covering core auth, board, and task flows

## 🛠️ Built With

**Frontend:**
- React (Vite)
- React Router
- Axios
- Tailwind CSS v4
- Recharts (dashboard charts)
- Socket.io Client (real-time updates)
- React Hot Toast (notifications)
- Lucide React (icons)

**Backend:**
- Node.js + Express
- MongoDB with Mongoose
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)
- Socket.io (real-time task updates)
- Multer + Cloudinary (file uploads)
- express-validator (server-side validation)

**Testing:**
- Jest + Supertest — backend API tests
- Vitest + React Testing Library — frontend component tests

The frontend runs at `http://localhost:5173`, and the backend runs at `http://localhost:5000`.

## 🌐 Deployment & Architecture

- Frontend is deployed on **Vercel**, built from `client/`, with `VITE_API_URL` set as an environment variable pointing to the deployed backend.
- Backend is deployed on **Render**, built from `server/`, with `MONGO_URI`, `JWT_SECRET`, `PORT`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` configured as environment variables in the Render dashboard — no secrets are committed to the repo.
- Socket.io runs on the same server instance as the REST API, using a shared HTTP server so both WebSocket and HTTP traffic are handled together.
- File uploads are streamed from Multer's in-memory buffer directly to Cloudinary, never written to local disk.
- The two services communicate purely over the REST API and WebSocket connection — the frontend never talks to MongoDB or Cloudinary directly.

## 📁 Project Structure

**`client/`** — React frontend
- `src/pages/Login.jsx` / `Signup.jsx` — Auth forms with client-side validation
- `src/pages/Dashboard.jsx` — Stat cards, charts, and board list/creation
- `src/pages/BoardView.jsx` — Kanban board with real-time task updates via Socket.io
- `src/pages/TaskDetail.jsx` — Full task view with attachment and delete permission checks
- `src/pages/AdminPanel.jsx` — Admin-only view of every board in the workspace
- `src/components/Navbar.jsx` — Role-aware navigation (Admin link only shown to admins)
- `src/components/ProtectedRoute.jsx` — Route guards for authenticated and admin-only pages
- `src/context/AuthContext.jsx` — Global auth state (user, login, logout)
- `src/api/axios.js` — Axios instance that attaches the JWT to every request

**`server/`** — Express + MongoDB backend
- `models/User.js` — User schema with password hashing
- `models/Board.js` — Board schema with owner and members
- `models/Task.js` — Task schema linked to a Board
- `middleware/auth.js` — JWT verification middleware
- `middleware/roleCheck.js` — Role-based access control middleware
- `routes/auth.js` — Signup, login, and profile endpoints
- `routes/boards.js` — Board CRUD, with admin-wide visibility
- `routes/tasks.js` — Task CRUD, file upload handling, and Socket.io event emission
- `config/db.js` — MongoDB connection setup
- `server.js` — Entry point — connects to MongoDB, starts Express and Socket.io

## 🎯 What This Project Demonstrates

This project was built as my capstone during the Full Stack Web Development internship, bringing together everything from earlier weeks into one production-style application:

- Designing a relational data model (Boards → Tasks) with proper CRUD on both resources
- Implementing role-based access control that's enforced on the backend, not just hidden in the UI
- Building real-time features with Socket.io, including room-based updates scoped per board
- Handling file uploads with Multer and Cloudinary without ever touching the local filesystem
- Managing auth state globally in React with Context and protecting routes by role
- Building a data visualization dashboard with recharts driven by live task data
- Writing genuine client- and server-side validation that can't be bypassed by skipping the frontend
- Structuring a full-stack app cleanly with separated frontend/backend concerns
- Deploying a two-part application live (frontend on Vercel, backend on Render) with environment-specific configuration

## 🧪 Testing

This project has test coverage across the backend and frontend — 10+ tests total.

| Layer | Tool | Location | Run Command |
|---|---|---|---|
| Backend | Jest + Supertest | `server/tests/` | `cd server && npm test` |
| Frontend | Vitest + React Testing Library | `client/src/pages/*.test.jsx` | `cd client && npm test` |

**What's covered:**
- Signup and login — happy paths, missing fields, duplicate emails, wrong passwords
- Task creation — validation failures (missing title), unauthorized access blocked
- Board access — members restricted to their own boards, admins see all boards
- Role enforcement — members blocked from admin-only routes, even with a valid token
- Form rendering, user input, and client-side validation on Login and Signup
- Dashboard rendering with stat cards and empty states

### Run everything
```bash
# Backend tests
cd server
npm test

# Frontend unit tests
cd client
npm test
```

## 🚀 Getting Started

Clone the repository and run it locally.

### Backend
1. Navigate to the server folder: `cd server`
2. Install dependencies: `npm install`
3. Create a `.env` file with `MONGO_URI`, `JWT_SECRET`, `PORT`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
4. Start the server: `node server.js`

### Frontend
1. Navigate to the client folder: `cd client`
2. Install dependencies: `npm install`
3. Create a `.env` file with `VITE_API_URL=http://localhost:5000/api`
4. Start the dev server: `npm run dev`

**Note:** the live backend runs on a free hosting tier, so the first request after inactivity may take up to 50 seconds to respond.

## 👩‍💻 Developed By

Sara Shafiq — Full Stack Web Development Intern, NeuroFive Solutions
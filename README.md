# Personal To-Do App

A multi-user task manager. Each person registers an account, signs in, and can see and manage **only their own tasks**.

Built for the GetFly Technologies internship assignment (December 2026).

## Key features

- **Accounts**: register, log in, log out. Passwords are hashed with bcrypt.
- **Tasks**: create, view, edit, delete; mark complete or reopen.
- **Task details**: title, description, priority (low / medium / high), due date and time.
- **Overview**: counts for pending, completed, overdue and upcoming tasks. Click a count to filter by it.
- **Search and filter**: search by title or description, filter by priority, sort by due date, priority or newest.
- **Profile**: update name and email, change password.
- **Privacy**: enforced in the backend on every task operation (see below).

## Technologies

| Layer    | Stack                                              |
| -------- | -------------------------------------------------- |
| Frontend | React 18, React Router, Vite                       |
| Backend  | Node.js, Express.js                                |
| Database | MongoDB with Mongoose                              |
| Auth     | JSON Web Tokens (JWT), bcryptjs                    |
| Security | helmet, CORS allow-list, rate limiting on auth     |

## Project structure

```
todo-app/
├── backend/
│   ├── server.js              # entry point: loads env, connects DB, starts server
│   └── src/
│       ├── app.js             # Express app, middleware, route mounting
│       ├── config/db.js       # MongoDB connection
│       ├── models/            # User and Task schemas
│       ├── middleware/        # auth (JWT check), error handling
│       └── routes/            # auth, profile, tasks
└── frontend/
    └── src/
        ├── api.js             # fetch wrapper, attaches the JWT
        ├── AuthContext.jsx    # logged-in user state
        ├── App.jsx            # routes + protected routes
        ├── pages/             # AuthPage (login/register), Dashboard, Profile
        └── components/        # Layout, TaskForm, TaskItem
```

## Setup

### Prerequisites

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # then edit .env
npm run dev                 # or: npm start
```

The API runs on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # optional, defaults are fine for local use
npm run dev
```

Open `http://localhost:5173`.

## Environment variables

**backend/.env**

| Variable         | Description                                          | Example                                     |
| ---------------- | ---------------------------------------------------- | ------------------------------------------- |
| `PORT`           | Port for the API                                     | `5000`                                      |
| `MONGODB_URI`    | MongoDB connection string                            | `mongodb://127.0.0.1:27017/personal_todo`   |
| `JWT_SECRET`     | Long random string used to sign tokens               | *(generate your own)*                       |
| `JWT_EXPIRES_IN` | Token lifetime                                       | `7d`                                        |
| `CLIENT_ORIGIN`  | Frontend URL allowed by CORS                         | `http://localhost:5173`                     |

**frontend/.env**

| Variable       | Description          | Example                     |
| -------------- | -------------------- | --------------------------- |
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

Generate a secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

`.env` files are git-ignored. Only the `.env.example` templates are committed; no real secrets are in this repository.

## How user accounts and private tasks work

1. **Register / log in** returns a signed JWT. The frontend stores it and sends it as `Authorization: Bearer <token>`.
2. The `auth` middleware verifies the token and loads the user into `req.user`. Every `/api/tasks` and `/api/profile` route is behind it, so unauthenticated requests get `401`.
3. Every task document has a required `user` field. It is set on the server from `req.user`, **never from the request body**.
4. Every task query includes the owner, for example `Task.findOne({ _id, user: req.user._id })`. This applies to list, stats, view, edit, complete/reopen and delete.
5. If someone requests another user's task id, the query matches nothing and the API returns `404 Task not found`, the same response as for an id that doesn't exist. It does not reveal that the task exists.
6. Request bodies are whitelisted (`title`, `description`, `priority`, `dueDate`), so a client cannot change `user` or other fields.

There is no admin role, no sharing and no assigning of tasks.

## API reference

| Method | Endpoint                   | Description                                   | Auth |
| ------ | -------------------------- | --------------------------------------------- | ---- |
| POST   | `/api/auth/register`       | Create account, returns token and user        | No   |
| POST   | `/api/auth/login`          | Log in, returns token and user                | No   |
| POST   | `/api/auth/logout`         | Log out (client discards the token)           | Yes  |
| GET    | `/api/auth/me`             | Current user                                  | Yes  |
| GET    | `/api/profile`             | View profile                                  | Yes  |
| PUT    | `/api/profile`             | Update name and email                         | Yes  |
| PUT    | `/api/profile/password`    | Change password                               | Yes  |
| GET    | `/api/tasks`               | List own tasks. Query: `status`, `priority`, `q`, `sort` | Yes |
| GET    | `/api/tasks/stats`         | Counts: pending, completed, overdue, upcoming | Yes  |
| POST   | `/api/tasks`               | Create a task                                 | Yes  |
| GET    | `/api/tasks/:id`           | View one own task                             | Yes  |
| PUT    | `/api/tasks/:id`           | Edit own task                                 | Yes  |
| PATCH  | `/api/tasks/:id/complete`  | Body `{ "completed": true/false }`            | Yes  |
| DELETE | `/api/tasks/:id`           | Delete own task                               | Yes  |

**Task status definitions**: *pending* = not completed; *overdue* = pending and due date has passed; *upcoming* = pending and due date is in the future; *completed* = marked done.

## Manually testing privacy

1. Register two accounts, A and B (use two browsers or a private window).
2. As A, create a task. Copy its id from the API response or browser network tab.
3. As B, call `GET`, `PUT`, `PATCH` and `DELETE` on `/api/tasks/<A's task id>` with B's token. All return `404`.
4. Confirm B's task list never contains A's tasks.

## Screenshots

Add your own screenshots to a `screenshots/` folder and link them here:

```md
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![New task](screenshots/new-task.png)
![Profile](screenshots/profile.png)
```

## Notes

- The JWT is stored in `localStorage` for simplicity. For production, httpOnly cookies are the safer option.
- Logout is client-side because tokens are stateless; a token blocklist would be needed for server-side revocation.

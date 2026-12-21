# Personal To-Do App

A simple and secure task management application designed to help users organize daily activities, manage priorities, and track task progress from one place.

## 1. Project Overview

The Personal To-Do App provides users with an organized workspace to manage their everyday tasks. Users can create an account, maintain a personal task list, set priorities and deadlines, and monitor their progress through a centralized dashboard.

The application focuses on simplicity, usability, and data privacy. Each user has access only to their own tasks, ensuring that personal task information remains separate between accounts.

##  Key Features

### User Account Management
- User registration and login.
- Secure password handling.
- Profile management and password updates.
- Protected access to personal information.

### Task Management
- Create, view, update, and delete tasks.
- Mark tasks as completed or reopen them.
- Assign priorities: Low, Medium, and High.
- Set due dates for better task planning.

### Search and Organization
- Search tasks by relevant keywords.
- Filter tasks according to their status and priority.
- Sort tasks for easier organization.

### Dashboard and Progress Tracking
- View total task statistics.
- Track pending and completed tasks.
- Identify overdue tasks.
- View upcoming tasks and deadlines.

### Data Privacy
- Separate task records for each user.
- Server-side ownership checks.
- Authenticated access to task operations.

## 2. Technology Stack

- Frontend: React.js, HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB
- Authentication: JSON Web Token (JWT)
- Password Security: bcrypt
- Development Tools: VS Code, Git, GitHub

## 3. Application Workflow

1. Users register or log in to access their accounts.
2. After successful authentication, they are redirected to their dashboard.
3. Users can create tasks by providing the required details.
4. Tasks can be updated, deleted, or marked as completed.
5. Search, filtering, and sorting options help organize task records.
6. Dashboard statistics provide an overview of current task progress.

## 4. Project Architecture

The application is divided into two primary sections:

**Frontend**
- Handles the user interface and navigation.
- Manages application pages and reusable components.
- Communicates with the backend for data operations.
- Displays task information and dashboard statistics.

**Backend**
- Handles user authentication and authorization.
- Processes task-related requests.
- Validates incoming data.
- Manages database operations.
- Enforces user-specific data access.

## 5. Project Structure

```text
personal-todo-app/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       └── api.js
│
├── backend/
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── app.js
│
├── screenshots/
│
└── README.md
```

## 6. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/suhaniNale/personal-todo-app.git
cd personal-todo-app
```

### Step 2: Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file using the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### Step 3: Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### Step 4: Open the Application

Open the local development URL displayed in your terminal.

Make sure the backend server and database connection are running before using the application.

## 7. Application Screenshots

Add screenshots of the implemented application to the `screenshots` folder.

### Login Page

![Login Page](screenshots/todo_login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Task Management

![Profile Management](screenshots/profile.png)

## 8. Testing and Validation

The following application flows should be verified:

- Registration and login with valid and invalid credentials.
- Creating, updating, and deleting tasks.
- Changing task completion status.
- Searching, filtering, and sorting tasks.
- Dashboard statistics and task counts.
- Access restrictions between different user accounts.
- Handling invalid requests and unexpected errors.

## 9. Code0 Development Activities

Code0 was used during the development process to assist with reviewing the implementation and identifying potential improvements.

The following activities were performed:

1. Backend implementation review.
2. Task API validation review.
3. Frontend component and code quality review.

Suggestions were checked against the existing implementation before deciding whether to apply them.

## 10. Future Enhancements

- Task reminder notifications.
- Recurring task scheduling.
- Additional dashboard insights.
- Task export functionality.

## 11. Repository

**GitHub:** https://github.com/suhaniNale/personal-todo-app

## 12. Author

**Suhani Nale**

GitHub: [suhaniNale](https://github.com/suhaniNale)

---

*Developed as a full-stack application to provide a practical and organized solution for personal task management.*
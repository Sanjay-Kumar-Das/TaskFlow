# TaskFlow – MERN Task Management Application

TaskFlow is a full-stack task management application built using the MERN stack. It allows users to register, log in, and manage their personal tasks through a responsive web interface.

## Demo

- **GitHub Repository: https://github.com/Sanjay-Kumar-Das/TaskFlow**

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected frontend routes.
- Authenticated API endpoints.

### Task Management
- Create, view, update and delete tasks.
- Set task descriptions and due dates.
- Assign task priorities: Low, Medium and High.
- Track task statuses: Pending, In Progress and Completed.
- Search tasks by title.
- Filter tasks by status and priority.
- Pagination and sorting.

### Security
- Password hashing.
- JWT verification.
- User-specific task access.
- Request rate limiting for authentication endpoints.
- HTTP security headers using Helmet.
- Backend input validation.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite, CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Security | Helmet, express-rate-limit |
| Development Tools | VS Code, Code0, Git, GitHub, Postman |

## Project Architecture

```text
TaskFlow/
│
├── client/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── server.js
│   └── .env.example
│
├── screenshots/
├── .gitignore
└── README.md
```

### Backend Architecture

The backend follows a modular structure:

- **Routes:** Define API endpoints.
- **Controllers:** Handle request processing and business logic.
- **Models:** Define MongoDB document structures.
- **Middleware:** Handle authentication, authorization and request processing.
- **Config:** Manage database connectivity.
- **Utils:** Store reusable utility functions.

### Authentication Flow

1. The user registers or logs in.
2. The backend validates the credentials.
3. The password is hashed during registration and compared during login.
4. The backend generates a JWT.
5. The frontend stores the token and attaches it to authenticated API requests.
6. The backend verifies the token before granting access to protected endpoints.

### Task Ownership

Each task stores the authenticated user's ID. Task queries are scoped to that user so one user cannot access another user's tasks through the task API.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get current user |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get user's tasks |
| GET | `/api/tasks/:id` | Get a task by ID |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

The task listing endpoint supports search, status filtering, priority filtering, pagination and sorting.

Example:

```text
GET /api/tasks?page=1&limit=6&status=Pending&priority=High
```

Authenticated task endpoints require:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Sanjay-Kumar-Das/TaskFlow.git
cd TaskFlow
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
```

### 3. Start the backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 4. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

## Screenshots


| Screenshot | File |
|---|---|
| Login page | `screenshots/Login page.png` |
| Registration page | `screenshots/Register page.png` |
| Task dashboard | `screenshots/Home page.png` |
| Create task form | `screenshots/Create new task.png` |
| Edit task | `screenshots/Edit task.png` |
| Search and filters | `screenshots/Filter task.png` |

Example:

```markdown
![TaskFlow Dashboard](screenshots/dashboard.png)
```

## Testing

| Test Case | Expected Result | Actual Result |
|---|---|---|
| User registration | Account created | Passed |
| User login | JWT token generated | Passed |
| Invalid login | Authentication rejected | Passed |
| Create task | Task saved in MongoDB | Passed |
| Update task | Task updated | Passed |
| Delete task | Task removed | Passed |
| Search tasks | Matching tasks displayed | Passed |
| Filter by status | Filtered tasks displayed | Passed |
| Protected routes | Unauthorized access rejected | Passed |

## Code0 Usage

Code0 was used as an AI-assisted development and review tool during the project.

See [CODE0_USAGE.md](CODE0_USAGE.md) for the actual activities performed, the suggestions reviewed, and the independent verification completed.

## Known Limitations

Update this section based on the final application:

- Authentication tokens are stored in browser local storage in this assessment version.
- Authentication rate limiting uses in-memory storage.
- Dashboard task statistics currently represent the displayed page and active filters, not a global database-wide summary.

## Future Improvements

- Dedicated dashboard statistics API.
- Task reminders and notifications.
- Task categories and labels.
- Improved authentication session management.
- Deployment with production environment configuration.

## Author

**Sanjaya Kumar Das**

GitHub:https://github.com/Sanjay-Kumar-Das

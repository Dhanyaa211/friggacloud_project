# DevTrack

## 1. Project name and description

DevTrack is a full-stack project and task management application for organizing work across workspaces and projects. It provides authentication, role-based access, Kanban task management, comments, activity tracking, search, filtering, and project/workspace administration.

The application is designed around a simple workflow: register or sign in, create a workspace, create projects, add tasks, and move work through a Kanban board.

## 2. Features and functionality

- User registration, sign-in, logout, and profile updates
- JWT-based authentication using an HttpOnly `devtrack_token` cookie
- Workspace and project creation
- Workspace and project member management
- Owner, admin, member, and viewer authorization roles
- Kanban boards with four statuses: To do, In progress, In review, and Completed
- Drag-and-drop task movement and position persistence
- Task creation, editing, assignment, priorities, labels, and due dates
- Task comments with edit and delete support
- Structured activity logs for workspace, project, task, and comment changes
- Task title/description search
- Status, priority, assignee, label, and due-date filtering
- Task sorting and paginated API responses
- Workspace and project settings pages

## 3. Technologies used

### Frontend

- React
- Vite
- React Router
- TanStack React Query
- HTML5 drag-and-drop
- JavaScript

### Backend

- Node.js
- Express
- JWT with `jsonwebtoken`
- bcrypt password hashing
- Zod request validation
- Helmet and CORS middleware

### Database

- MongoDB
- Mongoose

### Development and deployment tools

- TypeScript and JavaScript
- npm workspaces
- Vitest
- ESLint
- MongoDB Atlas or a local MongoDB instance
- Nginx or a reverse proxy for same-origin deployment

## 4. Application architecture

DevTrack follows a layered REST API architecture:

```text
React/Vite frontend
        |
        | HTTP requests to /api/v1
        v
Express routes and middleware
        |
        | Controllers and services
        v
Mongoose models
        |
        v
MongoDB
```

### Frontend

- React Router handles application routes.
- React Query manages server state, caching, optimistic task updates, mutations, and cache invalidation.
- The frontend uses a shared `fetch` wrapper with JSON handling and `credentials: "include"`.

### Backend

- Routes define REST endpoints.
- Middleware handles authentication, authorization, Zod validation, rate limiting, and error responses.
- Controllers translate HTTP requests into service calls.
- Services implement workspace, project, task, comment, and activity business logic.
- Mongoose models persist users, workspaces, projects, tasks, comments, and activity records.

### Main API groups

- `/api/v1/auth`
- `/api/v1/workspaces`
- `/api/v1/projects`
- `/api/v1/tasks`
- `/api/v1/comments`
- `/api/v1/health`

## 5. Setup and installation instructions

### Requirements

- Node.js 22.13 or newer
- npm
- A MongoDB database, such as MongoDB Atlas
- Git

### Clone the repository

```bash
git clone https://github.com/Dhanyaa211/friggacloud_project.git
cd friggacloud_project
```

### Install dependencies

Use the repository's package/workspace dependency setup:

```bash
npm ci
```

If dependencies have not been locked in the checkout yet, install the separate workspace dependencies as required:

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the repository root:

```text
NODE_ENV=development
PORT=5000
MONGODB_URI=<MongoDB connection string>
JWT_SECRET=<random secret of at least 32 characters>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
TRUST_PROXY_HOPS=0
```

Environment notes:

- `MONGODB_URI` must point to an accessible MongoDB database.
- `JWT_SECRET` should be a unique random value.
- `CLIENT_ORIGIN` must exactly match the browser origin in development or production.
- Never commit real database credentials or JWT secrets.

## 6. Instructions to run the application

### Development

Build the current compiled backend and frontend outputs, then start the API and static frontend:

```bash
npm run build
npm run start -w server
```

Serve `client/dist` through Vite or a static HTTP server on port `5173`. The browser should reach the API through:

```text
http://localhost:5173/api/v1
```

For the expected same-origin deployment layout, use a reverse proxy so:

- `/api/v1/*` is forwarded to Express
- Other routes serve `client/dist/index.html`

Verify the backend:

```text
GET http://localhost:5000/api/v1/health
```

Expected response:

```json
{
  "data": {
    "status": "ok"
  }
}
```

Verify the frontend by opening:

```text
http://localhost:5173
```

### Production build

```bash
npm run build
npm run start -w server
```

Publish the contents of `client/dist` behind HTTPS and configure the reverse proxy to preserve `/api/v1` and forward cookies.

## 7. Screenshots and application flow

### Sign in

Users sign in with a DevTrack account before accessing workspaces or projects.

![DevTrack sign-in page](docs/screenshots/01-sign-in.png)

### Registration

New users create an account with a name, email, and password.

![DevTrack registration page](docs/screenshots/02-register.png)

### Empty workspace dashboard

The dashboard gives a clear starting point when no workspace is available.

![DevTrack empty workspace dashboard](docs/screenshots/03-empty-dashboard.png)

### Create a workspace

A workspace groups projects, members, permissions, tasks, and activity.

![Create workspace dialog](docs/screenshots/04-create-workspace-modal.png)

After creation, the workspace dashboard shows task statistics and recent activity.

![Workspace dashboard](docs/screenshots/05-workspace-dashboard.png)

### Create a project

Users create projects with a name, project key, description, color, and status.

![Create project dialog](docs/screenshots/06-create-project-modal.png)

The project overview summarizes status, role, member count, task count, and recent activity.

![Project overview](docs/screenshots/07-project-created.png)

### Kanban board

The board organizes tasks into To do, In progress, In review, and Completed columns.

![Empty Kanban board](docs/screenshots/08-empty-kanban.png)

New tasks can include a description, status, priority, assignee, deadline, and labels.

![Create task dialog](docs/screenshots/09-create-task-modal.png)

Tasks can be moved between columns or reordered within a column. The server persists status and position.

![Kanban board with tasks](docs/screenshots/10-kanban-board-with-tasks.png)

### Task details

Selecting a task opens its detail drawer. Permitted users can update fields or delete the task.

![Task detail drawer](docs/screenshots/11-task-details.png)

### Comments and activity

Task comments are stored separately and displayed with the author and timestamp. Activity entries record comments, task changes, assignments, and status changes.

![Task comments and activity](docs/screenshots/12-comment-and-activity.png)

### Task list

The task list provides a table view alongside the Kanban board.

![Task list](docs/screenshots/13-task-list.png)

The list supports title/description search, status and priority filters, assignee and label filters, sorting, and pagination.

![Search and filtering](docs/screenshots/14-search-and-filters.png)

### Project settings

Project settings display project configuration and project member management.

![Project settings](docs/screenshots/15-project-settings.png)

### Workspace settings

Workspace settings support workspace renaming, member invitations, role changes, and workspace deletion.

![Workspace settings](docs/screenshots/16-workspace-settings.png)

## 8. AI development experience — Code0

Code0 was used as an AI-assisted development tool to accelerate implementation, UI review, planning, and implementation decisions. It acted as a development assistant rather than replacing repository inspection or manual verification.

Code0 was used to:

- Analyze existing application pages and server behavior
- Identify UI/UX improvements for a production-style SaaS experience
- Generate implementation task lists from a documented change plan
- Review implementation areas that affect usability and visual consistency
- Suggest and organize validation, testing, deployment, and documentation work

The resulting application behavior was checked against the working frontend and backend. Code0 suggestions were only recorded in the README or project structure where they corresponded to actual application behavior.

## 9. Specific Code0-assisted development tasks

1. **Professional SaaS UI/UX review**
   - Used Code0 to review the sidebar, navigation, dashboard hierarchy, Kanban readability, task cards, task drawer, comments, responsive behavior, empty states, loading states, and error feedback.

2. **Sidebar and navigation improvements**
   - Used Code0 to identify improvements to workspace navigation, project navigation, collapsed navigation behavior, mobile navigation, and active-route presentation.

3. **Kanban board usability**
   - Used Code0 to review Kanban column headers, empty states, task card hierarchy, drag-and-drop feedback, and board readability.

4. **Task detail and comment experience**
   - Used Code0 to improve task drawer form presentation, comment edit/delete affordances, status and priority controls, and activity visibility.

5. **Documentation and deployment preparation**
   - Used Code0 to prepare the application documentation structure and deployment guide, including build/start commands, environment variables, reverse proxy routing, MongoDB configuration, and smoke checks.

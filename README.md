CareerForge replaces fragmented university placement workflows with one system for recruitment drives, applications, approvals, and placement outcomes.

## Features

- Role-specific portals for students, recruiters, placement coordinators, and administrators.
- Recruiter verification and placement drive creation and lifecycle management.
- Student eligibility checks, applications, attendance history, and offer decisions.
- Result publishing, correction requests, and administrative review workflows.
- Student debarment governance and an immutable audit trail.
- Responsive navigation, search, theme switching, accessible dialogs, and print-friendly views.

## Tech Stack

- **Frontend:** React 19, React Router, Vite, Tailwind CSS 4, Axios.
- **Backend:** Node.js 20+, Express 4, Mongoose, MongoDB, Zod, JWT, and bcryptjs.
- **Backend verification:** Vitest, Supertest, and MongoDB Memory Server.

## How to Install and Run

### Prerequisites

- Node.js 20 or newer and npm.
- MongoDB running locally or a MongoDB connection URI.

### Configure and start the backend

From the repository root:

```sh
cd server
npm install
```

Copy the root `.env.example` file to `server/.env`, update its values for your environment, then start the API:

```sh
# macOS / Linux
cp ../.env.example .env

# Windows PowerShell
Copy-Item ..\.env.example .env

npm run dev
```

The API listens on port `5000` by default. To create the administrator and coordinator accounts configured in `server/.env`, run `node src/seed.js` from the `server/` directory.

### Start the frontend

In a second terminal, from the repository root:

```sh
cd client
npm install
npm run dev
```

Vite serves the client at `http://localhost:5173`. The client uses `http://localhost:5000` as its default API URL; set `VITE_API_URL` in the client environment to override it.

### Run backend tests and build the frontend

```sh
cd server
npm test

cd ../client
npm run build
```

## Screenshots

Screenshots will be added after the deployment views are captured.

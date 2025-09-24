# Youtube-Clone

This repository contains a small YouTube-like clone with a React + Vite frontend and a Node.js + Express backend (MySQL database). The project is split into two main folders:

- `youtube-clone/` - the frontend (Vite + React)
- `backend/` - the API server (Express, MySQL)

This README explains how to set up and run both parts on Windows using `cmd.exe`.

## Table of Contents
- Project overview
- Prerequisites
- Backend setup (database & env)
- Frontend setup
- Running the project (development)
- Useful scripts
- Troubleshooting
- Project structure
- Contributing

## Project overview

The backend exposes endpoints for listing videos, shorts, comments, user auth (register/login), subscribing, and more. The frontend (in `youtube-clone/`) consumes these endpoints to render a YouTube-like UI.

## Prerequisites

- Node.js (v18+ recommended)
- npm (comes with Node.js)
- MySQL server (or compatible MariaDB)
- Optional: `nodemon` and `concurrently` are already configured as devDependencies for the backend

On Windows, open a `cmd.exe` terminal to run the following commands.

## Backend setup

1. Open a `cmd.exe` and change to the backend folder:

```
cd d:\Documents\Code\youtube-clone\backend
```

2. Install dependencies:

```
npm install
```

3. Environment variables

The backend uses a `.env` file located in the `backend/` folder. Example variables in the repo's `.env`:

```
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=youtubedb
DB_USERNAME=root
DB_PASSWORD=your_db_password

ACCESS_TOKEN_SECRET=<a-very-long-secret>
REFRESH_TOKEN_SECRET=<another-secret>
```

Replace `your_db_password` and the secrets with secure values. The included `.env` in the repository already contains example values; do not commit secrets to public repositories.

4. Create the database and tables

- Start your MySQL server and create a database (named in `.env`, default `youtubedb`).
- Run the SQL schema `backend/tables.sql` to create the tables. Example using MySQL CLI (cmd.exe):

```
mysql -u root -p
-- then in mysql shell:
CREATE DATABASE IF NOT EXISTS youtubedb; 
USE youtubedb;
SOURCE d:\Documents\Code\youtube-clone\backend\tables.sql;
```

Or from `cmd.exe` in a single command:

```
mysql -u root -p youtubedb < d:\Documents\Code\youtube-clone\backend\tables.sql
```

5. Start the backend servers

From `backend/` you can run the two processes (main API and auth server) individually or together.

- Start main server (default port: 3000 or 4000 depending on file):

```
npm run server
```

- Start auth server:

```
npm run authServer
```

- Or start both in dev concurrently (requires `concurrently`):

```
npm run dev
```

Note: The repository contains two similar server files: `server.js` and `authServer.js`. Review console output to confirm which port each server uses (the code logs the port on startup).

## Frontend setup

1. Open a new `cmd.exe` and change to the frontend folder:

```
cd d:\Documents\Code\youtube-clone\youtube-clone
```

2. Install dependencies:

```
npm install
```

3. Start the dev server (Vite):

```
npm run dev
```

The frontend dev server runs on `http://localhost:5173/` by default. The backend CORS configuration permits requests from this origin.

## Running the full app (development)

1. Ensure MySQL is running and the database/tables exist and `.env` is configured.
2. From `backend/`, run `npm run dev` to start backend servers (or start them individually).
3. From `youtube-clone/`, run `npm run dev` to start the frontend.
4. Open `http://localhost:5173` in your browser.

## Useful scripts

- Backend (`backend/package.json`):
	- `npm run server` — start the main server with `nodemon` (auto-restart on changes)
	- `npm run authServer` — start the auth server with `nodemon`
	- `npm run dev` — start both servers concurrently (dev)

- Frontend (`youtube-clone/package.json`):
	- `npm run dev` — start Vite dev server
	- `npm run build` — build production assets
	- `npm run preview` — preview production build locally

## Environment & Security notes

- Secrets: Keep `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` secret. Use strong, randomly generated values.
- Use different DB credentials for production.
- Consider enabling HTTPS and secure cookie flags for production.

## Troubleshooting

- Database connection errors:
	- Verify MySQL is running and accessible at the host/port in `.env`.
	- Confirm username/password and database name are correct.

- Ports already in use:
	- If `3000`, `4000`, or `5173` are in use, either stop the conflicting process or change the port in the server code or Vite config.

- CORS / cookies not being sent:
	- Backend expects requests from `http://localhost:5173` and uses `credentials: true`. Ensure the frontend requests include credentials when needed.

## Project structure (top-level)

- `backend/` — Express API and database schema
	- `.env` — environment variables (not recommended to commit secrets)
	- `server.js`, `authServer.js` — server entry points
	- `tables.sql` — SQL schema for MySQL

- `youtube-clone/` — React + Vite frontend
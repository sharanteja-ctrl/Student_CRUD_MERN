# Student CRUD Application (MERN)

A deployable student management application with React + Vite, Express, Node.js and MongoDB Atlas.

## Features
- Create, list, update and delete students
- Search by name, email or course
- Public signup and login with hashed passwords and one-hour JWTs
- Bearer-token authentication for all student endpoints
- Server-side validation and duplicate-email handling
- Responsive layout, loading/error messages and delete confirmation
- Helmet, CORS allow-list, JSON body limit and API rate limiting

## Project structure
- `backend/` — Express REST API, authentication, and Mongoose models
- `frontend/` — React/Vite user interface
- `render.yaml` — Render backend service blueprint
- `vercel.json` — Vercel frontend build configuration (builds `frontend/` from the repository root)

## Run locally
1. Install Node.js 20.19+ and create a MongoDB Atlas database.
2. In `backend/`, run `npm install`, copy `.env.example` to `.env`, and set `MONGODB_URI`.
3. Generate a local signing secret with `openssl rand -hex 32` and set its output as `JWT_SECRET` in `backend/.env`. Keep it private and out of Git.
4. Set `CLIENT_ORIGIN=http://localhost:5173` in `backend/.env`.
5. In a terminal, run `cd backend && npm run dev`.
6. In another terminal, run `cd frontend && npm install`, copy `.env.example` to `.env`, then run `npm run dev`.
7. Open the Vite URL printed in the terminal (normally http://localhost:5173), create an account, or log in.

## Deployment summary
- Connect the repository's `render.yaml` as a Render Blueprint. Set `MONGODB_URI` and `CLIENT_ORIGIN` (your exact Vercel frontend origin) when prompted; the blueprint sets `NODE_ENV=production` and generates a separate `JWT_SECRET`.
- Import the repository root into Vercel. `vercel.json` builds the frontend from `frontend/`; set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`.
- Redeploy the frontend after changing `VITE_API_URL`. Update Render `CLIENT_ORIGIN` to the exact deployed Vercel origin and redeploy the backend.
- Keep `.env` files, credentials and private student data out of GitHub. Add secrets only through Render's environment settings.

## Authentication and Postman
- Public registration is enabled. Every registered account can access the same shared student list; records are not partitioned by user.
- `POST /api/auth/register` and `POST /api/auth/login` accept JSON with `email` and `password`, then return a `token`.
- In Postman, call either auth endpoint first, copy the returned token, then set Authorization to **Bearer Token** for requests to `/api/students`.
- Tokens expire after one hour. The frontend keeps the token in memory, so refreshing the page signs you out.

See `Student_CRUD_MERN_Deployment_Guide.docx` (provided separately) for the detailed walkthrough.

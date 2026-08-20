# MERN Expense Tracker

A beginner-friendly full stack Expense Tracker built with MongoDB, Express, React (Vite), and Node.js.

## Folder Structure

```
expense-tracker/
├── server/     -> Node + Express + MongoDB backend (REST API)
└── client/     -> React + Vite frontend
```

## Prerequisites

- Node.js (v18+) installed
- MongoDB running locally, OR a free MongoDB Atlas cluster

## 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# open .env and set your MONGO_URI
npm run dev
```

Backend runs at: http://localhost:5000

## 2. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Frontend runs at: http://localhost:5173

## 3. Test the API (optional, with Postman)

- GET    http://localhost:5000/api/transactions
- POST   http://localhost:5000/api/transactions
- GET    http://localhost:5000/api/transactions/:id
- PUT    http://localhost:5000/api/transactions/:id
- DELETE http://localhost:5000/api/transactions/:id

See the full chat explanation for a step-by-step walkthrough of every file.

# College Management System (CMS)

A full-stack College Management System built with the MERN stack (MySQL, Express, React, Node.js).

## Project Structure

```
collage-management-project/
├── backend/           # Express & Node.js API with Sequelize ORM
├── frontend/          # React & Vite Sidebar/Dashboard UI
└── .gitignore         # Root git configuration
```

## Features

- **Role-Based Access Control (RBAC)**: Admin, Faculty, and Student roles.
- **Authentication**: JWT-based login system.
- **LAN Access**: Configured to be reachable over a local network.
- **Responsive UI**: Built with Tailwind CSS and Lucide icons.

## Prerequisites

- Node.js (v18+)
- MySQL Server

## Getting Started

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   DB_HOST=127.0.0.1
   DB_USER=your_user
   DB_PASSWORD=your_password
   DB_NAME=cms_db
   JWT_SECRET=your_jwt_secret
   FRONTEND_URL=http://10.246.159.52:5173
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend/` directory:
   ```env
   VITE_API_BASE_URL=http://10.246.159.52:5000/api
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## LAN Usage

To access the system from another device on the same network:
- **Frontend**: `http://10.246.159.52:5173`
- **Backend API**: `http://10.246.159.52:5000/api`

## Database Initialization

The system uses Sequelize with `alter: true` to synchronize the database schema automatically. Check `backend/server.js` and `backend/models/` for details.

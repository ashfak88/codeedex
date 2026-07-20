# Help Desk Management System

A premium, modern Help Desk Management System built with the **MERN** stack (MongoDB, Express, React, Node.js), featuring a cyber-dark design theme, glassmorphic UI controls, JWT-based authentication, and role-based access controls.

---

## 🚀 Features

- **Authentication & Authorization**: JWT token-based authentication with protected frontend and backend routes.
- **Admin Dashboard**:
  - View all tickets created on the platform.
  - Create new support tickets.
  - Assign/reassign tickets to registered employees with departments shown.
  - Delete tickets.
- **Employee Dashboard**:
  - View a custom console showing only tickets assigned to them.
  - Update the status of assigned tickets (`Open`, `In Progress`, `Resolved`, `Closed`).
  - View logged-in employee department details.

---

## 🛠️ Prerequisites

- **Node.js** (v16+)
- **MongoDB** (running locally on `mongodb://127.0.0.1:27017` or configured via `.env`)

---

## ⚙️ Getting Started & Setup

### 1. Clone & Database Setup
Make sure MongoDB is running on your system.

### 2. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. Create or edit `.env` in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/helpdesk
   JWT_SECRET=supercomplexcyberpunksecretkey10928374!
   NODE_ENV=development
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 🔌 API Endpoints

### 🔐 Authentication
- `POST /api/auth/register` - Register a new user (Admin / Employee with department)
- `POST /api/auth/login` - Verify credentials and return JWT
- `GET /api/auth/me` - Retrieve current user profile

### 🎫 Ticket Management
- `POST /api/tickets` - Create new support ticket (Admin only)
- `GET /api/tickets` - Fetch all tickets (Admin sees all; Employee sees only assigned)
- `PUT /api/tickets/:id/assign` - Assign ticket to employee (Admin only)
- `PUT /api/tickets/:id/status` - Update ticket status (Admin, or Employee assigned to ticket)
- `DELETE /api/tickets/:id` - Delete ticket (Admin only)

### 👥 User & Employee Management
- `GET /api/users/employees` - List all employees with department details (Admin only)

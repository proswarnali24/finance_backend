# Finance Data Processing and Access Control Backend

This project is a backend assignment submission built with Node.js, Express, and MongoDB for a finance dashboard system. It focuses on clean backend structure, role-based access control, financial record processing, validation, and summary analytics.

## Features

- User management with roles and active or inactive status
- Role-based access control for `viewer`, `analyst`, and `admin`
- JWT authentication
- Financial record CRUD with filtering, search, and pagination
- Dashboard summary APIs for totals, net balance, category totals, recent activity, and monthly trends
- Input validation with Zod
- Centralized error handling
- MongoDB persistence with Mongoose
- Seed script for demo data

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- JWT
- Zod
- Morgan

## Project Structure

```text
src/
  config/         Environment and database connection
  controllers/    Request handlers
  middleware/     Auth, RBAC, validation, and error handling
  models/         Mongoose schemas
  routes/         API route definitions
  seed/           Seed script for sample data
  services/       Dashboard aggregation logic
  utils/          Shared helpers and constants
```

## Roles and Permissions

| Role | Dashboard Summary | View Records | Create Record | Update/Delete Record | Manage Users |
|------|-------------------|--------------|---------------|----------------------|--------------|
| Viewer | Yes | No | No | No | No |
| Analyst | Yes | Yes | No | No | No |
| Admin | Yes | Yes | Yes | Yes | Yes |

RBAC is enforced in middleware and applied directly in the route layer, so access rules are visible and explicit in the codebase.

## Authentication Flow

### Bootstrap registration

- `POST /api/v1/auth/register`
- Works only when the database has no users
- Always creates the first user as active `admin`
- Ignores any client-supplied `role` or `status`

### Login

- `POST /api/v1/auth/login`
- Returns a JWT token

### Current user

- `GET /api/v1/auth/me`
- Returns the authenticated user profile

After the first bootstrap user is created, all additional users must be created by an admin through the user management APIs.

## API Endpoints

### Health

- `GET /health`

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

### Users

Admin only:

- `POST /api/v1/users`
- `GET /api/v1/users`
- `GET /api/v1/users/:userId`
- `PATCH /api/v1/users/:userId`

### Financial Records

- `POST /api/v1/records` admin only
- `GET /api/v1/records` admin and analyst
- `GET /api/v1/records/:recordId` admin and analyst
- `PATCH /api/v1/records/:recordId` admin only
- `DELETE /api/v1/records/:recordId` admin only

Supported query parameters for `GET /api/v1/records`:

- `page`
- `limit`
- `type`
- `category`
- `dateFrom`
- `dateTo`
- `search`

### Dashboard

- `GET /api/v1/dashboard/summary`

Supported query parameters:

- `dateFrom`
- `dateTo`

Summary response includes:

- total income
- total expenses
- net balance
- category-wise totals
- recent activity
- monthly trends

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Create a `.env` file based on `.env.example`.

Example:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/finance-dashboard
JWT_SECRET=replace-this-with-a-strong-secret
JWT_EXPIRES_IN=1d
NODE_ENV=development
```

Environment variable notes:

- `PORT`: local server port
- `MONGODB_URI`: local MongoDB or MongoDB Atlas connection string
- `JWT_SECRET`: secret used to sign tokens
- `JWT_EXPIRES_IN`: token lifetime
- `NODE_ENV`: runtime mode

### 3. Start MongoDB

Use either:

- local MongoDB
- MongoDB Atlas

### 4. Seed sample data

```bash
npm run seed
```

Seeded demo users:

- `admin@finance.local` / `Admin@123`
- `analyst@finance.local` / `Analyst@123`
- `viewer@finance.local` / `Viewer@123`

### 5. Run the server

```bash
npm run dev
```

## Quick Evaluation Flow

1. Run MongoDB and create `.env`.
2. Run `npm install`.
3. Run `npm run seed`.
4. Run `npm run dev`.
5. Log in as admin and test user APIs, record creation, record listing, and dashboard summary.
6. Log in as analyst and verify read-only access to records and summary.
7. Log in as viewer and verify summary access only.

## Sample Requests

### Login

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@finance.local",
    "password": "Admin@123"
  }'
```

### Create user as admin

```bash
curl -X POST http://localhost:4000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "name": "Finance Analyst",
    "email": "analyst2@finance.local",
    "password": "Analyst@123",
    "role": "analyst",
    "status": "active"
  }'
```

### Create record as admin

```bash
curl -X POST http://localhost:4000/api/v1/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "amount": 2500,
    "type": "income",
    "category": "Consulting",
    "date": "2026-04-01",
    "notes": "Client payment"
  }'
```

### List records with pagination and filters

```bash
curl "http://localhost:4000/api/v1/records?page=1&limit=10&type=expense&category=Rent" \
  -H "Authorization: Bearer YOUR_ADMIN_OR_ANALYST_TOKEN"
```

### Get dashboard summary

```bash
curl http://localhost:4000/api/v1/dashboard/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Sample Responses

### Successful login

```json
{
  "status": "success",
  "data": {
    "token": "jwt-token-here",
    "user": {
      "id": "6611f6d1f53d5f5bbf1d1111",
      "name": "Admin User",
      "email": "admin@finance.local",
      "role": "admin",
      "status": "active"
    }
  }
}
```

### Successful record list

```json
{
  "status": "success",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  },
  "data": {
    "records": []
  }
}
```

### Forbidden access example

```json
{
  "status": "fail",
  "message": "You do not have permission to perform this action."
}
```

### Dashboard summary example

```json
{
  "status": "success",
  "data": {
    "totals": {
      "income": 7200,
      "expenses": 1645,
      "netBalance": 5555
    },
    "categoryTotals": [],
    "recentActivity": [],
    "monthlyTrends": []
  }
}
```

## Postman Collection

A ready-to-import Postman collection is included here:

- `postman/Finance-Backend.postman_collection.json`

It contains sample requests for:

- login
- list users
- create user
- create record
- list records
- dashboard summary
- forbidden viewer access check

## Assumptions and Tradeoffs

- JWT authentication is used for simplicity.
- Public registration is allowed only once for bootstrap.
- The first registered user is always forced to active `admin`.
- Deletion is implemented as hard delete.
- Search currently applies to the `notes` field.
- Tests and Swagger were not added to keep the assignment focused and compact.

## Submission Notes

- `node_modules` is intentionally excluded from submission.
- Use `.env.example` as the environment template.
- Seed data is included to make reviewer testing faster.

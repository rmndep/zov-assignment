# Finance Data Processing and Access Control System API

A production-quality RESTful backend built with Node.js, Express.js, and MongoDB (Mongoose) for managing financial records with role-based access control.

## Features

- **JWT Authentication** — Secure login, registration, and token-based access
- **RBAC (Role-Based Access Control)** — Viewer, Analyst, Admin roles with strict endpoint enforcement
- **Financial Records CRUD** — Create, read, update, and soft-delete financial records
- **Advanced Filtering** — Filter by date range, category, type, and free-text search
- **Pagination** — Configurable page/limit query parameters
- **Dashboard Analytics** — MongoDB aggregation-powered summaries (totals, category breakdown, monthly trends, recent transactions)
- **Input Validation** — Joi-based schema validation on all inputs
- **Centralized Error Handling** — Consistent JSON error responses with proper HTTP status codes
- **Rate Limiting** — IP-based request throttling (100 req / 15 min)
- **Soft Delete** — Records are marked as deleted, never physically removed
- **Security** — Helmet HTTP headers, CORS, body size limiting

## Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose
- JSON Web Token (jsonwebtoken)
- bcryptjs
- Joi (validation)
- express-rate-limit
- helmet + cors

## Project Structure

```
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── auth.controller.js     # Register, Login, Profile, Assign Role
│   ├── record.controller.js   # CRUD operations for financial records
│   └── analytics.controller.js # Dashboard analytics with aggregation
├── middlewares/
│   ├── auth.middleware.js     # JWT verification & RBAC authorization
│   └── error.middleware.js    # Centralized error handler
├── models/
│   ├── User.js                # User schema with password hashing
│   └── Record.js              # Financial record schema with soft delete
├── routes/
│   ├── auth.routes.js         # Auth endpoints
│   ├── record.routes.js       # Record CRUD endpoints
│   └── analytics.routes.js    # Analytics endpoints
├── utils/
│   └── validation.js          # Joi validation schemas
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
├── postman_collection.json    # Importable Postman collection
├── README.md
└── server.js                  # App entry point
```

## Setup & Running Locally

### Prerequisites
- Node.js v18+
- MongoDB (running locally or MongoDB Atlas URI)

### Installation

```bash
# Clone the repository
git clone <repo-url>

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### Environment Variables (.env)

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/finance_db
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

### Start the Server

```bash
# Production
npm start

# Development (with auto-restart)
npm run dev
```

## Roles & Permissions

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| View records | ✅ | ✅ | ✅ |
| View analytics | ❌ | ✅ | ✅ |
| Create records | ❌ | ❌ | ✅ |
| Update records | ❌ | ❌ | ✅ |
| Delete records | ❌ | ❌ | ✅ |
| Assign roles | ❌ | ❌ | ✅ |

## API Endpoints

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login & get JWT |
| GET | `/api/auth/me` | Private | Get current user profile |
| PUT | `/api/auth/assign-role` | Admin | Assign role to a user |

### Records
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/records` | All Roles | List records (filterable, paginated) |
| GET | `/api/records/:id` | All Roles | Get single record |
| POST | `/api/records` | Admin | Create a new record |
| PUT | `/api/records/:id` | Admin | Update a record |
| DELETE | `/api/records/:id` | Admin | Soft-delete a record |

### Analytics
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/analytics/summary` | Analyst, Admin | Dashboard summary stats |

## Sample API Requests

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@test.com","password":"password123","role":"Admin"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

### Create Record (use token from login)
```bash
curl -X POST http://localhost:5000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"amount":5000,"type":"income","category":"Salary","notes":"Monthly salary"}'
```

### Get Records with Filters
```bash
curl "http://localhost:5000/api/records?type=income&category=salary&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Analytics Summary
```bash
curl http://localhost:5000/api/analytics/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Postman Collection

Import `postman_collection.json` into Postman for ready-to-use API requests. Set the `token` collection variable after logging in.

# PrimeTrade.ai — Backend Intern Assignment

A production-ready REST API with JWT authentication, role-based access control, and a React frontend dashboard.

## Tech Stack

| Layer      | Technology                                  |
|------------|---------------------------------------------|
| Backend    | Node.js, Express.js                         |
| Auth       | JWT (jsonwebtoken) + bcryptjs (rounds=12)   |
| Database   | lowdb JSON store (swap for PostgreSQL/Mongo)|
| Validation | express-validator                           |
| Security   | helmet, cors, express-rate-limit            |
| API Docs   | Swagger UI (swagger-jsdoc)                  |
| Frontend   | React.js, Axios, CSS custom design          |

## Quick Start

### Backend
```bash
cd backend
npm install
cp .env.example .env       # Set JWT_SECRET for production
node src/config/seed.js    # Seed demo data
npm start                  # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start                  # http://localhost:3000
```

## Demo Credentials (after seed)

| Role  | Email               | Password |
|-------|---------------------|----------|
| Admin | admin@primetrade.ai | admin123 |
| User  | user@primetrade.ai  | user123  |

## API Endpoints

### Auth  (no JWT required)
- POST /api/v1/auth/register
- POST /api/v1/auth/login

### Auth  (JWT required)
- GET  /api/v1/auth/profile

### Auth  (Admin only)
- GET    /api/v1/auth/users
- DELETE /api/v1/auth/users/:id

### Tasks (JWT required)
- GET    /api/v1/tasks           (admin sees all, user sees own)
- GET    /api/v1/tasks/stats
- GET    /api/v1/tasks/:id
- POST   /api/v1/tasks
- PUT    /api/v1/tasks/:id
- DELETE /api/v1/tasks/:id

## Swagger Docs
http://localhost:5000/api-docs

## Response Format
All responses use a consistent envelope:
{ "success": true, "message": "...", "data": {...}, "timestamp": "..." }

## Security Practices
- bcrypt hashing (cost factor 12)
- JWT stateless auth (24h expiry)
- Role-based middleware (user vs admin)
- express-validator input sanitization
- Rate limiting: 100 req/15min global, 20 req/15min on auth
- Helmet security headers
- CORS restricted to FRONTEND_URL

## Database Schema

### Users
id, name, email (unique), password (hash), role (user|admin), createdAt, updatedAt

### Tasks
id, title, description, priority (low|medium|high), status (todo|in_progress|done),
dueDate, userId (FK), createdBy, createdAt, updatedAt

## Scalability Notes

1. **Horizontal scaling**: JWT is stateless — deploy N instances behind nginx/ALB
2. **Database**: Replace lowdb with PostgreSQL + Prisma. Add read replicas + indexes
3. **Caching**: Redis cache on /tasks/stats and list endpoints (30s TTL, invalidate on write)
4. **Microservices**: Split into auth-service, task-service, notification-service via message queue
5. **Docker**: Containerize with Dockerfile, orchestrate with Kubernetes + HPA
6. **Observability**: winston structured logs + prom-client Prometheus metrics

## Environment Variables

| Variable        | Default                   | Description           |
|-----------------|---------------------------|-----------------------|
| PORT            | 5000                      | Server port           |
| NODE_ENV        | development               | Environment           |
| JWT_SECRET      | (required in prod)        | JWT signing secret    |
| JWT_EXPIRES_IN  | 24h                       | Token expiry          |
| FRONTEND_URL    | http://localhost:3000     | Allowed CORS origin   |

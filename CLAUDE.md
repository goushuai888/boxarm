# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BoxArm is a device monitoring and management system with a Vue.js frontend and Node.js backend. The system provides device management, real-time monitoring, user authentication, and system logging capabilities.

### Architecture Decision: Pure MySQL Stack
This project has **intentionally removed Redis** to maintain simplicity:
- **Simpler deployment** - Only MySQL container needed
- **Reduced operational overhead** - Less services to monitor
- **Cost efficiency** - Lower memory and infrastructure requirements
- **MySQL performance** - Modern MySQL can handle the caching needs for this scale
- **Easier maintenance** - Single database system to manage

## Architecture

### Backend (Node.js + Fastify + TypeScript)
- **Framework**: Fastify 4.x for high-performance API server
- **Database**: MySQL 8.0+ with Prisma ORM
- **Cache**: **NO REDIS** - Pure MySQL architecture for simplicity
- **Authentication**: JWT-based authentication with bcryptjs password hashing
- **Validation**: Joi for input validation (not Zod)
- **Structure**: Layered architecture (Controllers → Services → Models)
- **Location**: `backend/` directory

### Frontend (Vue 3 + TypeScript)
- **Framework**: Vue 3 with TypeScript and Composition API
- **UI Components**: Element Plus
- **State Management**: Pinia
- **Routing**: Vue Router 4
- **Build Tool**: Vite
- **Location**: `frontend/` directory

## Common Development Commands

### Backend Development
```bash
cd backend

# Start development server with auto-reload
pnpm dev

# Build for production
pnpm build

# Run tests
pnpm test
pnpm test:watch
pnpm test:coverage

# Lint and fix code
pnpm lint
pnpm lint:fix

# Type checking
pnpm type-check

# Database operations
npx prisma generate    # Generate Prisma client
npx prisma db push     # Push schema changes
pnpm migrate          # Run database migrations
pnpm seed             # Seed test data
pnpm studio           # Open Prisma Studio
```

### Frontend Development
```bash
cd frontend

# Start development server
pnpm dev

# Build for production (with type checking)
pnpm build

# Build only (without type checking)
pnpm build-only

# Preview production build
pnpm preview

# Run unit tests
pnpm test:unit

# Lint and format
pnpm lint
pnpm format

# Type checking
pnpm type-check
```

### Full Stack Setup
The backend includes an automated setup script:
```bash
cd backend
./start.sh    # Sets up database, dependencies, and starts dev server
```

### Development Workflow with Docker MySQL

#### Before Starting Development
1. **Ensure Docker MySQL is running**:
   ```bash
   docker ps | grep boxarm-mysql    # Check if container exists and is running
   docker start boxarm-mysql        # Start if stopped
   ```

2. **If container doesn't exist, create it**:
   ```bash
   docker run -d --name boxarm-mysql -p 3306:3306 \
     -e MYSQL_ROOT_PASSWORD=root123 \
     -e MYSQL_DATABASE=boxarm \
     mysql:8.0
   ```

3. **Verify database connection**:
   ```bash
   cd backend
   npx prisma db push    # This will fail if database is not accessible
   ```

#### Daily Development Routine
1. Start Docker MySQL: `docker start boxarm-mysql`
2. Navigate to backend: `cd backend`
3. Start development server: `pnpm dev`
4. In another terminal, start frontend: `cd frontend && pnpm dev`

**Frontend runs on**: http://localhost:5173  
**Backend runs on**: http://localhost:3000

## Key Architecture Patterns

### Backend Structure
- **Controllers** (`src/controllers/`): Handle HTTP requests and responses
- **Services** (`src/services/`): Business logic layer
- **Routes** (`src/routes/`): API endpoint definitions with Fastify
- **Middleware** (`src/middleware/`): Authentication, validation, rate limiting
- **Types** (`src/types/`): TypeScript type definitions
- **Config** (`src/config/`): Database, logging, and app configuration

### Frontend Structure
- **Views** (`src/views/`): Page-level components
- **Components** (`src/components/`): Reusable UI components
- **Stores** (`src/stores/`): Pinia state management
- **Services** (`src/services/`): API communication layer
- **Router** (`src/router/`): Vue Router configuration

## Database & Environment

### Database Setup (Docker MySQL)
**IMPORTANT**: MySQL is deployed in Docker container with specific configuration.

#### Database Connection Details
- **Host**: `localhost` (Docker port mapping)
- **Port**: `3306` 
- **Database**: `boxarm`
- **Username**: `root`
- **Password**: `root123`
- **Container Name**: `boxarm-mysql`

#### Docker MySQL Management Commands
```bash
# Start MySQL container (if not running)
docker run -d --name boxarm-mysql -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=boxarm \
  -e MYSQL_CHARACTER_SET_SERVER=utf8mb4 \
  -e MYSQL_COLLATION_SERVER=utf8mb4_unicode_ci \
  mysql:8.0 --default-authentication-plugin=mysql_native_password

# Check container status
docker ps | grep boxarm-mysql

# Start existing container
docker start boxarm-mysql

# Stop container
docker stop boxarm-mysql

# Access MySQL console
docker exec -it boxarm-mysql mysql -u root -proot123

# View container logs
docker logs boxarm-mysql

# Remove container (WARNING: Data loss)
docker rm -f boxarm-mysql
```

#### Database Connection Rules
1. **Always ensure Docker MySQL container is running** before starting backend
2. **Database credentials are fixed**: root/root123 - do not change
3. **Port 3306 must be available** on host machine
4. **Database schema is managed by Prisma** - use `npx prisma db push` for changes

#### Important: Redis Removal
**⚠️ REDIS HAS BEEN REMOVED FROM THE ARCHITECTURE**
- **No Redis installation required**
- **No Redis configuration in .env**
- **All caching is handled by MySQL**
- **Simplified deployment and maintenance**
- **If you see Redis references in old documentation, ignore them**

### Application Default Credentials
- Admin: `admin` / `admin123`
- User: `user` / `user123`

### Environment Variables
Required backend environment variables in `.env`:
```env
# Database (Docker MySQL)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=boxarm
DB_USER=root
DB_PASSWORD=root123

# Application
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
CORS_ORIGIN=http://localhost:5173

# NOTE: NO REDIS CONFIGURATION NEEDED
# Redis has been removed from the architecture
```

## API Structure

### Main API Routes
- **Authentication**: `/api/auth/*` (login, register, user management)
- **Devices**: `/api/devices/*` (CRUD operations, statistics)
- **System Monitoring**: `/api/system/*` (logs, health checks)
- **Health Check**: `/health` (basic health status)

### API Documentation
- **Swagger UI**: Available at `/docs` when server is running
- **OpenAPI Spec**: Auto-generated from Fastify route definitions

### Response Format
Standardized JSON response structure:
```json
{
  "success": true,
  "message": "操作成功",
  "data": {},
  "error": null
}
```

## Testing & Quality

### Backend Testing
- Jest for unit and integration tests
- Supertest for API endpoint testing
- Test files in `tests/` directory

### Code Quality
- ESLint for code linting
- TypeScript for type safety
- Prisma for database schema validation

## Deployment

### Docker Support
- Backend includes Dockerfile and docker-compose.yml
- MySQL container setup included
- Production-ready container configuration

### Development vs Production
- Development uses `tsx watch` for hot reloading
- Production builds TypeScript to `dist/` directory
- Environment-specific configurations in `.env` files

## Key Dependencies

### Backend
- `fastify`: Web framework
- `@prisma/client`: Database ORM
- `@fastify/jwt`: JWT authentication
- `@fastify/cors`: CORS handling
- `@fastify/helmet`: Security headers
- `@fastify/rate-limit`: Request rate limiting
- `@fastify/swagger`: API documentation generation
- `@fastify/swagger-ui`: Interactive API documentation UI
- `@fastify/multipart`: File upload support
- `bcryptjs`: Password hashing (not bcrypt)
- `joi`: Input validation (not Zod)
- `winston`: Logging
- `mysql2`: MySQL database driver
- **NO REDIS DEPENDENCIES**

### Frontend
- `vue`: Frontend framework
- `element-plus`: UI component library
- `pinia`: State management
- `vue-router`: Client-side routing
- `axios`: HTTP client
- `vite`: Build tool and dev server
- `vitest`: Unit testing framework
- `vue-tsc`: TypeScript type checking for Vue
- `@element-plus/icons-vue`: Element Plus icon library

## Troubleshooting

### Common Issues

#### Docker MySQL Issues
1. **Container not starting**:
   ```bash
   # Check if port 3306 is already in use
   lsof -i :3306
   # Stop any existing MySQL processes
   sudo service mysql stop
   ```

2. **Connection refused**:
   ```bash
   # Ensure container is running
   docker ps | grep boxarm-mysql
   # Check container logs
   docker logs boxarm-mysql
   # Restart container if needed
   docker restart boxarm-mysql
   ```

#### Frontend Issues
1. **Type checking errors**:
   ```bash
   cd frontend
   # Run type check to see specific errors
   pnpm type-check
   # Clear cache and reinstall if needed
   rm -rf node_modules pnpm-lock.yaml
   pnpm install
   ```

2. **Build failures**:
   ```bash
   # Run build with verbose output
   pnpm build-only --mode development
   ```

#### Backend Issues
1. **Prisma client errors**:
   ```bash
   cd backend
   # Regenerate Prisma client
   npx prisma generate
   # Push schema changes
   npx prisma db push
   ```

2. **JWT token issues**:
   - Verify JWT_SECRET is set in `.env`
   - Check token expiration settings
   - Clear browser localStorage/sessionStorage

### Verification Commands
Run these commands to verify your setup:

```bash
# Check Docker MySQL
docker exec boxarm-mysql mysql -u root -proot123 -e "SELECT 'MySQL is working';"

# Check backend health (after starting backend)
curl http://localhost:3000/health

# Check if all required ports are available
netstat -tuln | grep -E ':(3000|3306|5173)'
```
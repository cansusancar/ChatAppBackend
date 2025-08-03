# ChatApp Backend

Backend API and API Gateway for modern chat application.

## Project Structure

```
chatapp-backend/
├── api/                   # Backend API (Port: 3100)
│   ├── src/
│   │   ├── auth/          # JWT Authentication
│   │   ├── chat/          # Chat room management
│   │   ├── messages/      # Message management
│   │   ├── users/         # User management
│   │   ├── entities/      # Database entities
│   │   ├── shared/        # Middleware, guards, utilities
│   │   └── config/        # Configuration files
│   ├── config/            # App configuration
│   ├── test/              # Test files
│   └── package.json       # API dependencies
├── gateway/               # API Gateway (Port: 3001)
│   ├── src/
│   │   ├── auth/          # Auth gateway
│   │   ├── chat/          # Chat gateway
│   │   ├── messages/      # Messages gateway
│   │   ├── users/         # Users gateway
│   │   └── config/        # Gateway configuration
│   └── package.json       # Gateway dependencies
└── package.json           # Root project management
```

## Technologies

- **Backend API**: NestJS, TypeORM, PostgreSQL, JWT
- **API Gateway**: NestJS, HTTP Module
- **Database**: PostgreSQL
- **Authentication**: JWT
- **Documentation**: Swagger/OpenAPI

## Installation

### Option 1: Manual Installation

#### 1. Install all dependencies

```bash
npm run install:all
```

#### 2. Database setup

Install PostgreSQL database and update the settings in `api/config/default.json` file.

#### 3. Run migrations

```bash
cd api
npm run migration:run
```

### Option 2: Docker Installation (Future Enhancement)

For easier setup and consistent development environment (not currently implemented):

```bash
# Clone the repository
git clone [your-repo-url]

# Start all services with Docker (when docker-compose.yml is available)
docker-compose up -d

# The application will be available at:
# - API: http://localhost:3100
# - Gateway: http://localhost:3001
# - Database: localhost:5432
```

### Option 3: Hybrid Setup (Current Setup)

If you have PostgreSQL running in Docker:

```bash
# Ensure PostgreSQL container is running (or start it if not running)
docker ps
# If not running, start with: docker-compose up -d postgres

# Run API and Gateway locally
npm run start:all
```

## Running

### Development Mode

```bash
# API only
npm run start:api

# Gateway only
npm run start:gateway

# Both together
npm run start:all
```

### Debug Mode

```bash
# API only
npm run debug:api

# Gateway only
npm run debug:gateway

# Both together
npm run debug:all
```

## API Endpoints

### Backend API (Port: 3100)

- **Swagger**: http://localhost:3100/api/v1/docs
- **Base URL**: http://localhost:3100/api/v1

### API Gateway (Port: 3001)

- **Swagger**: http://localhost:3001/api/docs
- **Base URL**: http://localhost:3001/api/v1

## Testing

```bash
# API tests
npm run test:api

# Gateway tests
npm run test:gateway

# All tests
npm run test:all
```

## Build

```bash
# API build
npm run build:api

# Gateway build
npm run build:gateway

# All build
npm run build:all
```

## Features

- JWT Authentication
- Chat room management (Private, Group, Public)
- Real-time messaging
- User management
- API Gateway pattern
- Swagger documentation
- Unit tests
- Debug configuration
- Database migrations

## Debug

VS Code debug configurations are available in `.vscode/launch.json` file:

- Debug Backend API
- Debug API Gateway
- Debug Tests

For detailed debug guide, see `DEBUG_GUIDE.md` file.

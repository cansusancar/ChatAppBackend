# API Gateway

This project is a gateway service that routes requests to the backend API.

## Installation

### Option 1: Manual Installation

1. **Create environment file:**

   ```bash
   cp env.example .env
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the application:**
   ```bash
   npm run start:dev
   ```

### Option 2: Docker Installation (Future Enhancement)

For easier setup and consistent development environment (not currently implemented):

```bash
# Start gateway with Docker (when docker-compose.yml is available)
docker-compose up gateway

# Or start all services
docker-compose up -d
```

### Option 3: Hybrid Setup (Current Setup)

If you have PostgreSQL running in Docker Desktop:

```bash
# Ensure PostgreSQL container is running
docker ps

# Run gateway locally
npm run start:dev
```

## Environment Variables

Configure the following variables in the `.env` file:

```env
# Gateway Configuration
NODE_ENV=development
PORT=3001

# Backend API Configuration
BACKEND_URL=http://localhost:3100

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Logging Configuration
LOG_LEVEL=debug
```

## Endpoints

### Health Check

- `GET /api/v1/health` - Gateway health status
- `GET /api/v1/health/backend` - Backend API connection status

### Authentication

- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration

### Users

- `GET /api/v1/users/profile` - Get user profile
- `PATCH /api/v1/users/profile` - Update user profile
- `GET /api/v1/users` - Get all users (Admin only)

### Chat Rooms

- `POST /api/v1/chat/rooms` - Create chat room
- `POST /api/v1/chat/rooms/direct` - Create direct room
- `GET /api/v1/chat/rooms` - Get user chat rooms
- `GET /api/v1/chat/public-rooms` - Get public chat rooms
- `GET /api/v1/chat/rooms/:id` - Get chat room by ID
- `PATCH /api/v1/chat/rooms/:id` - Update chat room
- `DELETE /api/v1/chat/rooms/:id` - Delete chat room
- `POST /api/v1/chat/rooms/:id/participants` - Add participants
- `DELETE /api/v1/chat/rooms/:id/participants` - Remove participants

### Messages

- `POST /api/v1/messages` - Create message
- `GET /api/v1/messages/room/:roomId` - Get room messages
- `PATCH /api/v1/messages/:id` - Update message
- `DELETE /api/v1/messages/:id` - Delete message
- `POST /api/v1/messages/:id/read` - Mark message as read
- `GET /api/v1/messages/room/:roomId/unread-count` - Unread message count

## Features

- **Error Logging**: Detailed error logs
- **Health Check**: Gateway and backend health monitoring
- **CORS**: Cross-origin request support
- **JWT Authentication**: Token-based authentication
- **Swagger Documentation**: API documentation

## Logging

The gateway supports the following log levels:

- `error`: Errors
- `warn`: Warnings
- `log`: General information
- `debug`: Debug information
- `verbose`: Detailed information

## Health Check

You can check system status with health check endpoints:

```bash
# Gateway health status
curl http://localhost:3001/api/v1/health

# Backend connection status
curl http://localhost:3001/api/v1/health/backend
```

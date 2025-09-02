# Authentication Backend API

A robust Node.js/Express.js authentication API with TypeScript, MongoDB, and JWT tokens.

## Features

- **User Registration & Login**
- **JWT Authentication** with access and refresh tokens
- **Password Reset** via email
- **Account Security** with login attempt limits and account locking
- **Email Integration** for welcome and password reset emails
- **Rate Limiting** for API protection
- **Input Validation** with Joi schemas
- **Error Handling** with custom error messages
- **Security** with Helmet, CORS, and other middleware

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** Joi
- **Email:** Nodemailer
- **Security:** Helmet, express-rate-limit, bcryptjs
- **Development:** Nodemon, ts-node

## Installation

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup:**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your environment variables in `.env`:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET` & `JWT_REFRESH_SECRET`: Generate secure random strings (min 32 chars)
   - Email configuration for password reset functionality

3. **Start Development Server:**
   ```bash
   npm run dev
   ```

4. **Build for Production:**
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| POST | `/api/v1/auth/register` | Register new user | 3/hour |
| POST | `/api/v1/auth/login` | User login | 5/15min |
| POST | `/api/v1/auth/logout` | User logout | - |
| POST | `/api/v1/auth/refresh-token` | Refresh access token | - |
| POST | `/api/v1/auth/forgot-password` | Request password reset | 3/hour |
| POST | `/api/v1/auth/reset-password` | Reset password with token | - |
| GET | `/api/v1/auth/profile` | Get user profile | - |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | API health status |
| GET | `/` | Server information |

## Request/Response Examples

### Register User
```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123"
}
```

### Login User
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123",
  "rememberMe": true
}
```

### Response Format
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "userId",
      "name": "John Doe",
      "email": "john@example.com",
      "isEmailVerified": false
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

## Security Features

- **Password Hashing:** bcrypt with configurable rounds
- **JWT Tokens:** Separate access and refresh tokens
- **Rate Limiting:** Different limits for various endpoints
- **Account Locking:** Temporary lock after failed attempts
- **Input Validation:** Comprehensive validation with Joi
- **CORS Protection:** Configurable origins
- **Helmet:** Security headers
- **Error Handling:** Secure error messages

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   ├── constants/        # Application constants
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Express middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── validators/      # Input validation schemas
├── .env.example         # Environment variables example
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── nodemon.json         # Nodemon configuration
```

## Environment Variables

See `.env.example` for all required environment variables. Key variables:

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for access tokens
- `JWT_REFRESH_SECRET`: Secret for refresh tokens
- `EMAIL_*`: Email service configuration
- `CLIENT_URL`: Frontend application URL

## Development

- **Hot Reload:** Nodemon watches for changes
- **TypeScript:** Full type safety
- **Logging:** Morgan for request logging
- **Linting:** ESLint with TypeScript rules

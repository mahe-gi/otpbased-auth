# OTP-Based Authentication System with Role-Based Access Control

A secure authentication system using OTP (One-Time Password) verification sent via Amazon SES, with JWT-based session management and role-based authorization.

## 🚀 Features

- **OTP Authentication**: Email-based login using 6-digit OTP codes
- **Amazon SES Integration**: Reliable email delivery for OTP codes
- **JWT Tokens**: Secure session management with JSON Web Tokens
- **Role-Based Access Control (RBAC)**: Four user roles with different permissions
- **Security**: Bcrypt password hashing, OTP expiry, rate limiting support
- **Activity Logging**: Track all authentication and user management activities

## 👥 User Roles

1. **SuperAdmin**: Full system access, can manage all users
2. **Manager**: Can manage employees and telecallers
3. **Employee**: Standard user access
4. **Telecaller**: Standard user access with limited permissions

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL Database
- AWS Account with SES configured
- Verified email address in AWS SES

## 🔧 Setup Instructions

### 1. Environment Configuration

Copy the example environment file and configure your settings:

```bash
cp .env.example .env
```

Update `.env` with your actual values:

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/your_database"

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# OTP Configuration
OTP_EXPIRY_MINUTES=10
OTP_MAX_ATTEMPTS=3

# AWS SES Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
SES_FROM_EMAIL=noreply@yourdomain.com
```

### 2. Database Setup

Run Prisma migrations to create the database schema:

```bash
npm run prisma:migrate
```

Generate Prisma Client:

```bash
npm run prisma:generate
```

### 3. AWS SES Configuration

1. **Verify your sender email** in AWS SES Console
2. If in sandbox mode, verify recipient emails too
3. Request production access for unlimited sending
4. Create IAM user with `ses:SendEmail` permission
5. Add AWS credentials to `.env` file

### 4. Create First SuperAdmin User

Use Prisma Studio or MySQL client to create your first user:

```bash
npm run prisma:studio
```

Or run this SQL:

```sql
INSERT INTO User (name, email, role, isActive, createdAt, updatedAt)
VALUES ('Admin User', 'admin@yourdomain.com', 'superadmin', true, NOW(), NOW());
```

## 🔐 API Endpoints

### Authentication Endpoints

#### 1. Request OTP

```http
POST /api/auth/request-otp
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "message": "OTP has been sent to user@example.com. Please check your inbox.",
  "expiresIn": 10
}
```

#### 2. Verify OTP & Login

```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "role": "employee"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 3. Get Current User

```http
GET /api/auth/me
Authorization: Bearer <your-jwt-token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "role": "employee",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### 4. Logout

```http
POST /api/auth/logout
Authorization: Bearer <your-jwt-token>
```

### User Management Endpoints (Protected)

#### 1. Get All Users

```http
GET /api/users?page=1&limit=10&role=employee&search=john
Authorization: Bearer <your-jwt-token>
```

**Access:** Manager, SuperAdmin

#### 2. Create User

```http
POST /api/users
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "employee"
}
```

**Access:** SuperAdmin only

#### 3. Update User

```http
PUT /api/users/:id
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "role": "manager",
  "isActive": true
}
```

**Access:** SuperAdmin only

#### 4. Delete User

```http
DELETE /api/users/:id
Authorization: Bearer <your-jwt-token>
```

**Access:** SuperAdmin only

## 🛡️ Authorization Middleware

### Available Middleware Functions

```javascript
import {
  authenticate,
  authorize,
  isSuperAdmin,
  isManagerOrAbove,
  hasAnyRole,
  optionalAuth,
} from "./middleware/auth.middleware.js";
```

### Usage Examples

```javascript
// Require authentication
router.get("/profile", authenticate, getProfile);

// Require specific role
router.post("/users", authenticate, authorize("superadmin"), createUser);

// Require one of multiple roles
router.get(
  "/reports",
  authenticate,
  authorize("superadmin", "manager"),
  getReports
);

// Custom role check
router.get("/dashboard", authenticate, isManagerOrAbove, getDashboard);

// Optional authentication
router.get("/public-data", optionalAuth, getPublicData);
```

## 🧪 Testing with cURL

### 1. Request OTP

```bash
curl -X POST http://localhost:3025/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@yourdomain.com"}'
```

### 2. Verify OTP

```bash
curl -X POST http://localhost:3025/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@yourdomain.com","otp":"123456"}'
```

### 3. Access Protected Route

```bash
curl -X GET http://localhost:3025/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### 4. Create User (SuperAdmin only)

```bash
curl -X POST http://localhost:3025/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"New User",
    "email":"newuser@example.com",
    "role":"employee"
  }'
```

## 🧪 Testing with Postman

1. **Import Collection**: Create a new collection in Postman
2. **Set Base URL**: `http://localhost:3025/api`
3. **Create Environment Variable**: `jwt_token`

### Request Flow:

1. **Request OTP** → Copy OTP from email
2. **Verify OTP** → Save token from response
3. **Set Token** → Add to Authorization header: `Bearer {{jwt_token}}`
4. **Access Protected Routes** → Use saved token

## 📁 Project Structure

```
backend/
├── config/
│   └── jwt.config.js           # JWT configuration
├── controllers/
│   └── auth.controller.js      # Authentication logic
├── middleware/
│   └── auth.middleware.js      # Auth & RBAC middleware
├── routes/
│   ├── auth.routes.js          # Auth endpoints
│   └── users.routes.js         # User management
├── services/
│   └── email.service.js        # AWS SES email sending
├── utils/
│   ├── crypto.util.js          # OTP & password hashing
│   └── jwt.util.js             # JWT token utilities
├── prisma/
│   └── schema.prisma           # Database schema
├── .env.example                # Environment template
└── index.js                    # Express app entry
```

## 🔒 Security Best Practices

1. **Never commit `.env` file** - Keep credentials secure
2. **Use strong JWT secret** - Generate with `openssl rand -base64 32`
3. **Enable AWS SES Production Access** - Remove sandbox limitations
4. **Implement rate limiting** - Prevent OTP spam
5. **Use HTTPS in production** - Encrypt all traffic
6. **Rotate JWT tokens** - Implement refresh tokens for long sessions
7. **Monitor failed login attempts** - Add account lockout mechanism

## 🐛 Troubleshooting

### OTP Email Not Received

1. Check AWS SES sandbox mode - verify recipient email
2. Check spam folder
3. Verify SES sender email is verified
4. Check AWS CloudWatch logs for delivery status

### JWT Token Errors

1. Ensure `JWT_SECRET` is set in `.env`
2. Check token hasn't expired
3. Verify `Bearer ` prefix in Authorization header

### Database Connection Issues

1. Verify `DATABASE_URL` format
2. Ensure MySQL server is running
3. Check database user permissions
4. Run `npm run prisma:migrate` to sync schema

## 📝 Development Commands

```bash
# Start development server
npm run dev

# Run database migrations
npm run prisma:migrate

# Generate Prisma Client
npm run prisma:generate

# Open Prisma Studio (DB GUI)
npm run prisma:studio

# Push schema changes without migration
npm run prisma:push
```

## 🚀 Production Deployment

1. Set `NODE_ENV=production` in environment
2. Use strong, unique `JWT_SECRET`
3. Request AWS SES production access
4. Enable HTTPS/SSL
5. Set up proper CORS configuration
6. Implement rate limiting (e.g., express-rate-limit)
7. Add logging and monitoring
8. Set up automated backups

## 📄 License

MIT

## 🤝 Support

For issues or questions, please create an issue in the repository.

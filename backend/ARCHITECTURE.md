# 🏗️ System Architecture Overview

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            CLIENT APPLICATION                            │
│                         (Frontend - React/Vue)                          │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 │ HTTP/HTTPS
                                 │
┌────────────────────────────────▼────────────────────────────────────────┐
│                          EXPRESS.JS SERVER                               │
│                         (Node.js Backend)                               │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                        MIDDLEWARE LAYER                           │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │  │
│  │  │   CORS   │  │   JSON   │  │  Logger  │  │  Error   │        │  │
│  │  │  Handler │  │  Parser  │  │          │  │  Handler │        │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    AUTHENTICATION LAYER                           │  │
│  │                                                                    │  │
│  │  ┌────────────────────────────────────────────────────────────┐  │  │
│  │  │           /api/auth Routes (Public)                        │  │  │
│  │  │                                                             │  │  │
│  │  │  POST /request-otp  ──────────┐                           │  │  │
│  │  │  POST /verify-otp  ───────┐   │                           │  │  │
│  │  │  GET  /me (Protected) ─┐  │   │                           │  │  │
│  │  │  POST /logout ─────────┤  │   │                           │  │  │
│  │  │                        │  │   │                           │  │  │
│  │  └────────────────────────┼──┼───┼───────────────────────────┘  │  │
│  │                           │  │   │                               │  │
│  │  ┌────────────────────────▼──▼───▼───────────────────────────┐  │  │
│  │  │            Auth Controller                                 │  │  │
│  │  │  • requestOTP()                                           │  │  │
│  │  │  • verifyOTP()                                            │  │  │
│  │  │  • getCurrentUser()                                       │  │  │
│  │  │  • logout()                                               │  │  │
│  │  └───────────────────────────┬────────────────────────────────┘  │  │
│  └──────────────────────────────┼────────────────────────────────────┘  │
│                                 │                                        │
│  ┌──────────────────────────────▼────────────────────────────────────┐  │
│  │                   AUTHORIZATION LAYER                             │  │
│  │                                                                    │  │
│  │  ┌──────────────────────────────────────────────────────────────┐│  │
│  │  │  Auth Middleware                                             ││  │
│  │  │  • authenticate()      - Verify JWT token                    ││  │
│  │  │  • authorize()         - Check user roles                    ││  │
│  │  │  • isSuperAdmin()      - SuperAdmin only                     ││  │
│  │  │  • isManagerOrAbove()  - Manager/SuperAdmin                  ││  │
│  │  │  • hasAnyRole()        - Flexible role check                 ││  │
│  │  └──────────────────────────────────────────────────────────────┘│  │
│  └──────────────────────────────┬────────────────────────────────────┘  │
│                                 │                                        │
│  ┌──────────────────────────────▼────────────────────────────────────┐  │
│  │                    PROTECTED ROUTES                                │  │
│  │                                                                    │  │
│  │  ┌────────────────────────────────────────────────────────────┐  │  │
│  │  │  /api/users (Manager/SuperAdmin)                           │  │  │
│  │  │  GET    /       - List users                               │  │  │
│  │  │  POST   /       - Create user (SuperAdmin)                 │  │  │
│  │  │  PUT    /:id    - Update user (SuperAdmin)                 │  │  │
│  │  │  DELETE /:id    - Delete user (SuperAdmin)                 │  │  │
│  │  └────────────────────────────────────────────────────────────┘  │  │
│  │                                                                    │  │
│  │  ┌────────────────────────────────────────────────────────────┐  │  │
│  │  │  Other Protected Routes (Your business logic)              │  │  │
│  │  │  • Clients, Campaigns, Reports, etc.                       │  │  │
│  │  └────────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                          │
└─────────┬────────────────────────────────────────┬─────────────────────┘
          │                                        │
          │                                        │
┌─────────▼──────────┐              ┌─────────────▼────────────┐
│   SERVICES LAYER   │              │    UTILITIES LAYER       │
│                    │              │                          │
│ ┌────────────────┐ │              │ ┌──────────────────────┐ │
│ │ Email Service  │ │              │ │  Crypto Utils        │ │
│ │ (AWS SES)      │ │              │ │  • generateOTP()     │ │
│ │                │ │              │ │  • hashOTP()         │ │
│ │ • sendOTPEmail │ │              │ │  • compareOTP()      │ │
│ │ • sendWelcome  │ │              │ └──────────────────────┘ │
│ └────────────────┘ │              │                          │
│                    │              │ ┌──────────────────────┐ │
└────────────────────┘              │ │  JWT Utils           │ │
                                    │ │  • generateToken()   │ │
                                    │ │  • verifyToken()     │ │
                                    │ │  • decodeToken()     │ │
                                    │ └──────────────────────┘ │
                                    │                          │
                                    └──────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                         DATA PERSISTENCE LAYER                          │
│                           (Prisma ORM)                                  │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    DATABASE MODELS                                │  │
│  │                                                                    │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌─────────────┐  │  │
│  │  │   User   │  │   OTP    │  │ ActivityLog  │  │   Client    │  │  │
│  │  │          │  │          │  │              │  │             │  │  │
│  │  │ • id     │  │ • id     │  │ • id         │  │ • id        │  │  │
│  │  │ • name   │  │ • email  │  │ • userId     │  │ • name      │  │  │
│  │  │ • email  │  │ • hash   │  │ • action     │  │ • type      │  │  │
│  │  │ • role   │  │ • expiry │  │ • desc       │  │ ...         │  │  │
│  │  │ ...      │  │ ...      │  │ ...          │  │             │  │  │
│  │  └──────────┘  └──────────┘  └──────────────┘  └─────────────┘  │  │
│  │                                                                    │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 │
┌────────────────────────────────▼────────────────────────────────────────┐
│                             MySQL DATABASE                               │
│                         (Production Database)                           │
└─────────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                        EXTERNAL SERVICES                                 │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                     Amazon SES (AWS)                             │   │
│  │  • Send OTP emails                                              │   │
│  │  • Send welcome emails                                          │   │
│  │  • Send notifications                                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Authentication Flow Diagram

```
┌─────────┐                                                    ┌─────────┐
│ Client  │                                                    │ Server  │
└────┬────┘                                                    └────┬────┘
     │                                                              │
     │ 1. POST /api/auth/request-otp                               │
     │    { email: "user@example.com" }                            │
     ├────────────────────────────────────────────────────────────►│
     │                                                              │
     │                                      2. Check user exists    │
     │                                         & is active          │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      3. Generate 6-digit OTP │
     │                                         (e.g., "123456")     │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      4. Hash OTP with bcrypt │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      5. Store in OTP table   │
     │                                         with expiry time     │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      6. Send email via SES   │
     │                                              ├───────────────►
     │                                                              │ SES
     │                                              ◄───────────────┤
     │ ◄─────────────────────────────────────────────               │
     │ Response: { success: true, expiresIn: 10 }                  │
     │                                                              │
     │                                                              │
┌────▼────┐                                                    ┌────┴────┐
│  Email  │◄───────────────────────────────────────────────────┤   AWS   │
│  Inbox  │     7. User receives OTP: 123456                   │   SES   │
└────┬────┘                                                    └─────────┘
     │
     │ 8. User enters OTP
     │
┌────▼────┐                                                    ┌─────────┐
│ Client  │                                                    │ Server  │
└────┬────┘                                                    └────┬────┘
     │                                                              │
     │ 9. POST /api/auth/verify-otp                                │
     │    { email: "user@example.com", otp: "123456" }             │
     ├────────────────────────────────────────────────────────────►│
     │                                                              │
     │                                      10. Find OTP record     │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      11. Check expiry        │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      12. Compare OTP hash    │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      13. Mark OTP verified   │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      14. Generate JWT token  │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      15. Log activity        │
     │                                              ◄───────────────┤
     │                                                              │
     │ ◄─────────────────────────────────────────────               │
     │ Response:                                                    │
     │ {                                                            │
     │   success: true,                                             │
     │   data: {                                                    │
     │     user: { id, name, email, role },                         │
     │     token: "eyJhbGciOiJIUzI1NiIsInR5..."                    │
     │   }                                                          │
     │ }                                                            │
     │                                                              │
     │ 16. Store token in localStorage/cookie                      │
     │                                                              │
     │                                                              │
     │ 17. Subsequent requests with token                          │
     │    Authorization: Bearer <token>                            │
     ├────────────────────────────────────────────────────────────►│
     │                                                              │
     │                                      18. Verify JWT          │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      19. Check user active   │
     │                                              ◄───────────────┤
     │                                                              │
     │                                      20. Check role/perms    │
     │                                              ◄───────────────┤
     │                                                              │
     │ ◄─────────────────────────────────────────────               │
     │ Response: Protected resource data                           │
     │                                                              │
```

## Role-Based Access Control Matrix

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     RBAC PERMISSION MATRIX                              │
├─────────────────┬───────────┬──────────┬──────────┬────────────────────┤
│   Permission    │ SuperAdmin│ Manager  │ Employee │    Telecaller      │
├─────────────────┼───────────┼──────────┼──────────┼────────────────────┤
│ Login (OTP)     │     ✓     │    ✓     │    ✓     │         ✓          │
│ View Profile    │     ✓     │    ✓     │    ✓     │         ✓          │
│ Update Profile  │     ✓     │    ✓     │    ✓     │         ✓          │
│ Logout          │     ✓     │    ✓     │    ✓     │         ✓          │
├─────────────────┼───────────┼──────────┼──────────┼────────────────────┤
│ List Users      │     ✓     │    ✓     │    ✗     │         ✗          │
│ Create User     │     ✓     │    ✗     │    ✗     │         ✗          │
│ Update User     │     ✓     │    ✗     │    ✗     │         ✗          │
│ Delete User     │     ✓     │    ✗     │    ✗     │         ✗          │
│ Assign Roles    │     ✓     │    ✗     │    ✗     │         ✗          │
├─────────────────┼───────────┼──────────┼──────────┼────────────────────┤
│ Manage Clients  │     ✓     │    ✓     │    ✗     │         ✗          │
│ View Reports    │     ✓     │    ✓     │    ✓     │         ✓          │
│ Assign Tasks    │     ✓     │    ✓     │    ✗     │         ✗          │
├─────────────────┼───────────┼──────────┼──────────┼────────────────────┤
│ System Settings │     ✓     │    ✗     │    ✗     │         ✗          │
│ View Logs       │     ✓     │    ✓     │    ✗     │         ✗          │
│ API Access      │     ✓     │    ✓     │    ✓     │         ✓          │
└─────────────────┴───────────┴──────────┴──────────┴────────────────────┘

✓ = Allowed
✗ = Denied
```

## File Structure

```
backend/
├── config/
│   └── jwt.config.js              # JWT & OTP configuration
│
├── controllers/
│   └── auth.controller.js         # Auth logic (request/verify OTP)
│
├── middleware/
│   └── auth.middleware.js         # JWT verification & RBAC
│
├── routes/
│   ├── auth.routes.js             # Auth endpoints
│   └── users.routes.js            # User management (example)
│
├── services/
│   └── email.service.js           # AWS SES integration
│
├── utils/
│   ├── crypto.util.js             # OTP & password hashing
│   └── jwt.util.js                # JWT token utilities
│
├── scripts/
│   └── create-superadmin.js       # Create first user
│
├── prisma/
│   ├── schema.prisma              # Database schema
│   └── migrations/                # Migration files
│
├── index.js                       # Express app entry point
├── package.json                   # Dependencies
├── .env.example                   # Environment template
│
├── AUTH_README.md                 # Setup & usage guide
├── IMPLEMENTATION_SUMMARY.md      # This file
├── POSTMAN_COLLECTION.md          # API testing collection
└── test-auth.js                   # Test script
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND STACK                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Runtime:        Node.js v16+                              │
│  Framework:      Express.js v5                             │
│  Database:       MySQL                                     │
│  ORM:            Prisma                                    │
│                                                             │
│  Authentication:                                            │
│    • JWT:        jsonwebtoken                              │
│    • Hashing:    bcryptjs                                  │
│    • Validation: express-validator                         │
│                                                             │
│  Email Service:  Amazon SES (@aws-sdk/client-ses)          │
│                                                             │
│  Security:                                                  │
│    • CORS                                                   │
│    • Input validation                                       │
│    • Password hashing (bcrypt)                             │
│    • JWT token encryption                                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

```
Request → CORS → JSON Parser → Routes → Middleware → Controller
                                            ↓
                                      Validation
                                            ↓
                                    Business Logic
                                            ↓
                                    Services/Utils
                                            ↓
                                      Prisma ORM
                                            ↓
                                        Database
                                            ↓
                                       Response
```

This architecture provides a secure, scalable, and maintainable authentication system with clear separation of concerns and role-based access control.

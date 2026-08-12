# Modular Express.js Backend Architecture

A enterprise-grade Express.js REST API structured with Controller-Service-Repository pattern, TypeScript, Zod schema validation, JWT Authentication, Multer file upload support, logging, and seed database management.

## 📁 Directory Structure

```
backend/
├── src/
│   ├── app.ts                 # Express application initialization & middleware setup
│   ├── server.ts              # Server execution entry point
│   │
│   ├── config/
│   │   ├── database.ts        # Persistent JSON / In-Memory database manager
│   │   ├── env.ts             # Environment configuration & default values
│   │   ├── logger.ts          # File & console logging handler
│   │   └── index.ts           # Config module barrel export
│   │
│   ├── common/
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts     # JWT authentication & role authorization
│   │   │   ├── error.middleware.ts    # Global centralized error handler
│   │   │   ├── validate.middleware.ts # Zod body, query & param validator
│   │   │   └── upload.middleware.ts   # Multer file storage & upload limits
│   │   │
│   │   ├── utils/
│   │   │   ├── jwt.ts         # Token signing, verification, and decoding
│   │   │   ├── hash.ts        # Password hashing using bcryptjs
│   │   │   ├── response.ts    # Standardized JSON response helpers
│   │   │   ├── pagination.ts  # Array/DB pagination and page math
│   │   │   └── helpers.ts     # Unique IDs, date formatters, sanitization
│   │   │
│   │   ├── constants/
│   │   │   └── index.ts       # HTTP Status codes, User roles, Enums
│   │   ├── errors/
│   │   │   └── index.ts       # Custom AppError exception hierarchy
│   │   └── types/
│   │       └── index.ts       # Global TypeScript request/response interfaces
│   │
│   ├── routes/
│   │   └── index.ts           # Central API v1 router mounting feature routes
│   │
│   ├── modules/
│   │   ├── auth/              # Auth registration, login, JWT refresh & profile
│   │   ├── users/             # User management CRUD & role authorization
│   │   ├── tickets/           # Support ticket & task lifecycle
│   │   ├── shops/             # Retail shop / store locations
│   │   ├── customers/         # Client CRM records
│   │   └── assets/            # Hardware/software asset inventory with uploads
│   │
│   ├── database/
│   │   ├── seed.ts            # Pre-seeded database initializer
│   │   └── migrations/        # Database migration place
│   │
│   └── docs/
│       └── swagger.ts         # OpenAPI 3.0 specification & schema generator
│
├── uploads/                   # Uploaded media & document storage
├── logs/                      # Application runtime log files
├── .env                       # Environment variables
├── .env.example               # Environment template
├── package.json               # Package dependencies & scripts
├── tsconfig.json              # TypeScript compilation config
└── README.md                  # Backend documentation
```

## 🚀 API Endpoints

### 🔐 Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` - Create user account
- `POST /api/v1/auth/login` - Authenticate & obtain JWT
- `POST /api/v1/auth/refresh-token` - Issue fresh access token
- `POST /api/v1/auth/logout` - Revoke refresh token
- `GET /api/v1/auth/me` - Get current authenticated user profile

### 👤 Users (`/api/v1/users`)
- `GET /api/v1/users` - Search & paginate user list
- `GET /api/v1/users/:id` - Fetch user details
- `POST /api/v1/users` - Create user (Admin/Manager)
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user (Admin)

### 🎫 Tickets (`/api/v1/tickets`)
- `GET /api/v1/tickets` - List tickets (filter by status & priority)
- `GET /api/v1/tickets/:id` - Fetch single ticket
- `POST /api/v1/tickets` - Create support ticket
- `PUT /api/v1/tickets/:id` - Update ticket details or status
- `DELETE /api/v1/tickets/:id` - Delete ticket

### 🏪 Shops (`/api/v1/shops`)
- `GET /api/v1/shops` - List store locations
- `GET /api/v1/shops/:id` - Get shop info
- `POST /api/v1/shops` - Add new shop outlet
- `PUT /api/v1/shops/:id` - Edit shop info
- `DELETE /api/v1/shops/:id` - Remove shop outlet

### 👥 Customers (`/api/v1/customers`)
- `GET /api/v1/customers` - List CRM customer accounts
- `GET /api/v1/customers/:id` - Get customer profile
- `POST /api/v1/customers` - Add customer
- `PUT /api/v1/customers/:id` - Update customer record
- `DELETE /api/v1/customers/:id` - Delete customer record

### 📦 Assets (`/api/v1/assets`)
- `GET /api/v1/assets` - Inventory list (hardware, software, documents)
- `GET /api/v1/assets/:id` - Get asset details
- `POST /api/v1/assets` - Register asset (supports file upload via `file` field)
- `PUT /api/v1/assets/:id` - Update asset info or replacement file
- `DELETE /api/v1/assets/:id` - Remove asset

### 🛠 System & Admin
- `GET /api/v1/health` - Server health status
- `GET /api/v1/logs` - Fetch latest application logs
- `POST /api/v1/seed` - Reset & re-seed database with sample data
- `GET /api/v1/docs/swagger.json` - Raw OpenAPI 3.0 specification JSON

## 🛠 Running the Backend

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Seed sample database records
npm run seed

# Build production bundle
npm run build
```

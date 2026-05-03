# Lab Management System

A scalable multi-vendor lab management system built with MERN stack, GraphQL, and Winston logging. This platform enables lab vendors to register, get verified by admins, and manage their customers, bookings, and reports efficiently.

## Project Structure

```
your-lab-manager/
|
+-- client/                 # React frontend
|   +-- src/
|   |   +-- components/     # Reusable UI components
|   |   +-- contexts/       # React contexts (Auth, etc.)
|   |   +-- pages/         # Page components
|   |   |   +-- vendor/    # Vendor-specific pages
|   |   |   +-- admin/     # Admin-specific pages
|   |   +-- App.js         # Main App component
|   +-- public/            # Static assets
|   +-- package.json       # Frontend dependencies
|
+-- server/                 # Node.js backend
|   +-- src/
|   |   +-- config/        # Configuration files (including GraphQL)
|   |   +-- controllers/   # Route controllers
|   |   +-- services/      # Business logic layer
|   |   +-- models/        # MongoDB schemas
|   |   +-- routes/        # REST API routes
|   |   +-- graphql/       # GraphQL schemas and resolvers
|   |   |   +-- schemas/  # GraphQL type definitions
|   |   |   +-- resolvers/ # GraphQL resolvers
|   |   +-- middleware/    # Auth & validation middleware
|   |   +-- utils/         # Utility functions (including Winston logger)
|   |   +-- app.js         # Main server file
|   +-- package.json       # Backend dependencies
|   +-- .env.example      # Environment variables template
|
+-- logs/                   # Winston log files
+-- package.json           # Root package.json with scripts
+-- README.md              # This file
```

## Quick Start

### 1. Install Dependencies

**Root dependencies:**

```bash
npm install
```

**Server dependencies:**

```bash
cd server
npm install
```

**Client dependencies:**

```bash
cd client
npm install
```

### 2. Environment Setup

Create environment file for server:

```bash
cd server
cp .env.example .env
```

Edit `.env` with your configuration:

```bash
MONGO_URI=mongodb://localhost:27017/lab-management
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
```

### 3. Start Development Servers

**Start both servers from root:**

```bash
# Start server (port 5000)
npm run server

# Start client (port 3000) - in separate terminal
npm run client
```

Or start individually:

```bash
# Server
cd server && npm run dev

# Client
cd client && npm start
```

## Available Endpoints

### REST API

- **Server**: `http://localhost:5000`
- **Vendor Routes**: `/api/vendor/*`
- **Admin Routes**: `/api/admin/*`
- **Customer Routes**: `/api/customers/*`
- **Booking Routes**: `/api/bookings/*`
- **Health Check**: `/health`

### GraphQL

- **GraphQL API**: `http://localhost:5000/graphql`
- **GraphQL Playground**: `http://localhost:5000/graphql-playground` (development only)

## Features Implemented

### Backend (Server)

- **Express.js** server with security middleware
- **MongoDB** with Mongoose ODM
- **JWT Authentication** with refresh tokens
- **GraphQL** with Apollo Server 4
- **Winston Logging** with multiple transports
- **Rate Limiting** and CORS protection
- **File Upload** support (ready for Cloudinary/S3)
- **Redis** ready for caching and queues

### Frontend (Client)

- **React 18** with hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls
- **JWT Token** management
- **Role-based** authentication (Vendor/Admin)
- **Responsive** design

### Database Models

- **Vendor**: Lab registration and verification
- **Customer**: Customer management
- **Booking**: Test booking and scheduling

## Default Credentials

### Admin Account

- **Email**: admin@labmanager.com
- **Password**: admin123

## Development Scripts

From root directory:

```bash
npm run server    # Start backend server
npm run client    # Start frontend client
npm run build     # Build frontend for production
```

## Logging System

The system uses Winston for comprehensive logging:

- **Console**: Colored output for development
- **Error Log**: `logs/error.log`
- **Combined Log**: `logs/combined.log`

## Production Deployment

1. **Build client**: `npm run build`
2. **Set environment variables** in server/.env
3. **Start server**: `npm start`

## Tech Stack

- **Frontend**: React, Tailwind CSS, Axios
- **Backend**: Node.js, Express, MongoDB
- **GraphQL**: Apollo Server 4
- **Logging**: Winston
- **Auth**: JWT with refresh tokens

---

Built with love for the healthcare industry! <3

## Tech Stack

### Backend

- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Bcrypt** for password hashing
- **BullMQ** + Redis for queue processing
- **Winston** for logging
- **Helmet** & CORS for security

### Frontend

- **React** 18 with hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **React Hook Form** for forms
- **Axios** for API calls
- **React Hot Toast** for notifications

## Project Structure

```
your-lab-manager/
|
+-- src/                    # Backend source code
|   +-- config/            # Configuration files
|   +-- controllers/       # Route controllers
|   +-- services/          # Business logic layer
|   +-- models/            # MongoDB schemas
|   +-- routes/            # API routes
|   +-- middleware/        # Auth & validation middleware
|   +-- utils/             # Utility functions
|   +-- queues/            # Background job processing
|   +-- app.js             # Main server file
|
+-- client/                 # Frontend React app
|   +-- src/
|   |   +-- components/     # Reusable UI components
|   |   +-- contexts/       # React contexts (Auth, etc.)
|   |   +-- pages/          # Page components
|   |   |   +-- vendor/    # Vendor-specific pages
|   |   |   +-- admin/     # Admin-specific pages
|   |   +-- App.js         # Main App component
|   |   +-- index.js       # Entry point
|   +-- public/            # Static assets
|
+-- package.json           # Backend dependencies
+-- .env.example          # Environment variables template
+-- README.md              # This file
```

## Quick Start

### Prerequisites

- Node.js (v16+)
- MongoDB (local or cloud)
- Redis (for caching and queues)

### 1. Clone and Setup

```bash
git clone <repository-url>
cd your-lab-manager
```

### 2. Backend Setup

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# MONGO_URI, JWT_SECRET, etc.
```

### 3. Frontend Setup

```bash
cd client
npm install
cd ..
```

### 4. Start Development Servers

**Backend:**

```bash
npm run dev
```

Server runs on: http://localhost:5000

**Frontend:**

```bash
cd client
npm start
```

Client runs on: http://localhost:3000

## API Endpoints

### Vendor Routes

- `POST /api/vendor/register` - Register new vendor
- `POST /api/vendor/login` - Vendor login
- `GET /api/vendor/profile` - Get vendor profile
- `PUT /api/vendor/profile` - Update vendor profile
- `GET /api/vendor/dashboard` - Get dashboard stats

### Admin Routes

- `POST /api/admin/login` - Admin login
- `GET /api/admin/vendors` - Get all vendors (with pagination)
- `PUT /api/admin/vendors/:id/approve` - Approve vendor
- `PUT /api/admin/vendors/:id/reject` - Reject vendor
- `GET /api/admin/dashboard` - Get admin dashboard stats

### Customer Routes

- `POST /api/customers` - Create new customer
- `GET /api/customers` - Get vendor's customers
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Booking Routes

- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get vendor's bookings
- `PUT /api/bookings/:id/status` - Update booking status
- `POST /api/bookings/:id/upload-report` - Upload test report

## Database Schema

### Vendor Model

```javascript
{
  labName: String,
  ownerName: String,
  email: String,
  phone: String,
  password: String,
  address: Object,
  licenseNumber: String,
  documents: Array,
  status: "pending" | "approved" | "rejected",
  isVerified: Boolean
}
```

### Customer Model

```javascript
{
  vendorId: ObjectId,
  name: String,
  age: Number,
  gender: String,
  phone: String,
  email: String,
  address: Object,
  medicalHistory: Array
}
```

### Booking Model

```javascript
{
  customerId: ObjectId,
  vendorId: ObjectId,
  testType: String,
  testName: String,
  status: "pending" | "sample_collected" | "processing" | "completed",
  scheduledDate: Date,
  reportUrl: String,
  amount: Number
}
```

## Default Credentials

### Admin Account

- **Email**: admin@labmanager.com
- **Password**: admin123

## Production Deployment

### Environment Variables

```bash
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb://your-production-db
JWT_SECRET=your-super-secret-key
CLIENT_URL=https://your-domain.com
```

### Scaling Considerations

- **Database**: Use MongoDB Atlas for production
- **File Storage**: Configure Cloudinary or AWS S3 for reports
- **Caching**: Enable Redis for dashboard caching
- **Queue**: Use BullMQ for background jobs
- **Monitoring**: Add Winston logging and metrics

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the repository or contact the development team.

---

Built with love for the healthcare industry! <3

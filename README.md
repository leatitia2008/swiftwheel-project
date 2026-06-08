# 🚀 SwiftWheels Enterprise - Fleet Management System

**Location:** Huye City, Rwanda  
**Purpose:** Digitalize daily operations for vehicle rental, sales, promotions, customer feedback, and employee coordination

---

## ✨ Features

### Core Functionality
- **Authentication:** Session-based login with JWT password reset
- **Fleet Management:** Full CRUD for vehicles with real-time availability tracking
- **Rental Reservations:** Booking system with automatic pricing calculation
- **Vehicle Sales:** Sales transaction recording with status updates
- **Promotions:** Discount management applicable to specific vehicles or all
- **Customer Management:** Complete customer database with search
- **Feedback Handling:** Customer feedback and rating system
- **Employee Coordination:** Staff management and task tracking
- **Reports:** Customer-vehicle-promotion analysis with performance metrics
- **Responsive Design:** Works on desktop, tablet, and mobile

### Technical Stack
- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4 + React Router
- **Backend:** Node.js + Express 5 + MySQL 2
- **Security:** bcrypt password hashing + JWT tokens + express-session
- **Database:** MySQL with relational integrity

---

## 📋 Prerequisites

Before running this application, ensure you have:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **MySQL Server** (v8 or higher) - [Download](https://dev.mysql.com/downloads/)
3. **Git** (optional, for cloning)

---

## 🚀 Installation & Setup

### Step 1: Import Database Schema

**Option A - Using MySQL Workbench / phpMyAdmin:**
1. Open MySQL Workbench or phpMyAdmin
2. Create a new connection (host: localhost, user: root, password: leave empty)
3. Import the `schema.sql` file from the root directory
4. This will create the `swiftwheels` database with all tables

**Option B - Using Command Line:**
```bash
# Login to MySQL
mysql -u root -p

# Run these commands
CREATE DATABASE swiftwheels;
USE swiftwheels;
SOURCE path/to/schema.sql;
EXIT;
```

**Option C - Using Node.js Setup Script:**
```bash
cd backend-project
node setup.js
```

### Step 2: Configure Backend

```bash
cd backend-project

# Dependencies are already installed, but if needed:
npm install

# Check .env file (already created with default values)
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=swiftwheels
# PORT=5000
```

### Step 3: Configure Frontend

```bash
cd frontend-project

# Dependencies are already installed, but if needed:
npm install
```

---

## 🎯 Running the Application

### Start Backend Server (Terminal 1)

```bash
cd backend-project
npm run dev
```

Backend will run on: **http://localhost:5000**

### Start Frontend Server (Terminal 2)

```bash
cd frontend-project
npm run dev
```

Frontend will run on: **http://localhost:5173**

---

## 👤 Default Login Credentials

After importing the schema, use these credentials to login:

- **Email:** admin@swiftwheels.com
- **Password:** Admin@123

**Note:** For security, register a new admin account and delete the default one.

---

## 📱 Application Pages

### Public Pages
- `/login` - User login
- `/register` - New user registration
- `/forgot-password` - Request password reset token
- `/reset-password` - Reset password using token

### Protected Pages (Require Login)
- `/` - Dashboard with summary statistics
- `/customers` - Customer management (CRUD + Search)
- `/vehicles` - Vehicle fleet management (CRUD + Search)
- `/rentals` - Rental booking system (CRUD + Search)
- `/sales` - Vehicle sales tracking (CRUD)
- `/promotions` - Discount promotions (CRUD + Search)
- `/feedback` - Customer feedback management (CRUD)
- `/employees` - Employee coordination (CRUD + Search)
- `/report` - Customer-Promotion-Performance report (with print)

---

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Login and create session
- `POST /api/auth/logout` - Logout and destroy session
- `GET /api/auth/me` - Get current logged-in user
- `POST /api/auth/forgot-password` - Generate reset token
- `POST /api/auth/reset-password` - Reset password with token

### Customers
- `GET /api/customers?search=query` - List all customers (with search)
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Vehicles
- `GET /api/vehicles?search=query&status=&type=` - List vehicles (with filters)
- `POST /api/vehicles` - Add vehicle
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle

### Promotions
- `GET /api/promotions?search=query` - List promotions
- `POST /api/promotions` - Create promotion
- `PUT /api/promotions/:id` - Update promotion
- `DELETE /api/promotions/:id` - Delete promotion

### Rentals
- `GET /api/rentals?search=query` - List rentals
- `POST /api/rentals` - Create rental booking
- `PUT /api/rentals/:id` - Update rental
- `DELETE /api/rentals/:id` - Delete rental

### Sales
- `GET /api/sales` - List all sales
- `POST /api/sales` - Record vehicle sale
- `DELETE /api/sales/:id` - Delete sale

### Feedback
- `GET /api/feedback` - List all feedback
- `POST /api/feedback` - Add feedback
- `DELETE /api/feedback/:id` - Delete feedback

### Employees
- `GET /api/employees?search=query` - List employees
- `POST /api/employees` - Add employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Reports
- `GET /api/reports/customer-promotions` - Customer-vehicle-promotion report
- `GET /api/reports/summary` - Dashboard summary statistics

---

## 📊 Database Schema

### Tables
1. **users** - System users (admins, staff)
2. **customers** - Rental/purchase customers
3. **vehicles** - Vehicle fleet inventory
4. **promotions** - Discount promotions
5. **rentals** - Rental reservations
6. **sales** - Vehicle sale transactions
7. **feedback** - Customer feedback
8. **employees** - Staff coordination

---

## 🎨 UI Features

- **Responsive Design:** Works on all screen sizes
- **Dark Sidebar:** Professional blue navigation
- **Search Functionality:** Real-time search on all pages
- **Modal Forms:** Clean popup forms for CRUD operations
- **Status Badges:** Color-coded status indicators
- **Print Support:** Print-friendly reports
- **Real-time Updates:** Instant UI updates after operations

---

## 🔒 Security Features

- **Password Hashing:** bcrypt with salt rounds
- **JWT Tokens:** For password reset with expiration
- **Session Management:** Secure session cookies
- **SQL Injection Protection:** Parameterized queries
- **CORS Protection:** Configured for specific origin
- **Input Validation:** Both client and server-side

---

## 📝 Development Notes

### Backend Structure (server.js)
- All backend logic in single file for simplicity
- Express session middleware for authentication
- MySQL connection pool for performance
- RESTful API design
- Comprehensive error handling

### Frontend Structure
- React 19 with functional components and hooks
- React Router for navigation
- Axios for API calls with credentials
- Context API for global auth state
- Tailwind CSS v4 for styling
- Reusable Modal and Layout components

---

## 🐛 Troubleshooting

### Database Connection Error
```
Error: ER_ACCESS_DENIED_NO_PASSWORD_ERROR
```
**Solution:** Update `.env` file with your MySQL credentials

### Port Already in Use
```
Error: EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in `.env` or kill process using the port

### CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:** Ensure backend is running and frontend URL matches CORS config

### Schema Import Failed
**Solution:** Run the setup script: `node backend-project/setup.js`

---

## 📞 Support

For issues or questions about SwiftWheels Enterprise:
- Check the troubleshooting section above
- Review the code comments in `server.js` and component files
- Ensure MySQL server is running
- Verify all dependencies are installed

---

## 🎯 Project Structure

```
MUJAWARIYA_JOSELINE_NATIONAL_PRACTICAL_EXAM_2026/
│
├── schema.sql                  # MySQL database schema
│
├── backend-project/
│   ├── .env                    # Environment variables
│   ├── server.js               # Complete backend logic
│   ├── setup.js                # Database setup script
│   └── package.json            # Backend dependencies
│
└── frontend-project/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx      # Main layout with sidebar
    │   │   └── Modal.jsx       # Reusable modal component
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── ForgotPassword.jsx
    │   │   ├── ResetPassword.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Customers.jsx
    │   │   ├── Vehicles.jsx
    │   │   ├── Promotions.jsx
    │   │   ├── Rentals.jsx
    │   │   ├── Sales.jsx
    │   │   ├── Feedback.jsx
    │   │   ├── Employees.jsx
    │   │   └── Report.jsx
    │   ├── api.js              # Axios instance
    │   ├── AuthContext.jsx     # Global auth state
    │   ├── App.jsx             # Routes
    │   ├── main.jsx            # Entry point
    │   └── index.css           # Tailwind v4 import
    └── package.json            # Frontend dependencies
```

---

## ✅ Features Checklist

- [x] Session-based login with JWT password reset
- [x] User registration form
- [x] Full CRUD operations on all entities
- [x] Search functionality on all list pages
- [x] Responsive design with Tailwind CSS v4
- [x] MySQL database with relational integrity
- [x] Real-time vehicle availability tracking
- [x] Customer-vehicle-promotion report with performance metrics
- [x] All code with understandable comments
- [x] Clean and professional UI/UX

---

**Built with ❤️ for SwiftWheels Enterprise - Huye City, Rwanda**

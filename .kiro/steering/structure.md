# Project Structure

## Root Organization
```
├── backend project/          # Node.js/Express backend
├── frontend project/         # React frontend
└── .kiro/                   # Kiro configuration and steering
```

## Backend Structure (`backend project/`)
```
├── config/
│   ├── db.js                # MongoDB connection configuration
│   └── seed.js              # Database seeding script
├── controllers/             # Route handlers and business logic
│   ├── authController.js    # Authentication endpoints
│   ├── departmentController.js
│   ├── employeeController.js
│   └── salaryController.js
├── middlewares/             # Express middleware functions
│   ├── authMiddleware.js    # JWT authentication middleware
│   ├── errorMiddleware.js   # Error handling middleware
│   └── validateMiddleware.js # Input validation middleware
├── models/                  # Mongoose schemas and models
│   ├── User.js             # User authentication model
│   ├── Employee.js         # Employee data model
│   ├── Department.js       # Department model
│   └── Salary.js           # Salary/payroll model
├── routes/                  # Express route definitions
├── services/                # Business logic layer
│   ├── authService.js
│   ├── departmentService.js
│   ├── employeeService.js
│   └── salaryService.js
├── server.js               # Main application entry point
├── package.json
└── .env                    # Environment variables
```

## Frontend Structure (`frontend project/EPMS-project/`)
```
├── src/
│   ├── api/                # API client functions
│   │   ├── axiosClient.js  # Axios configuration
│   │   ├── authAPI.js      # Authentication API calls
│   │   ├── departmentAPI.js
│   │   ├── employeeAPI.js
│   │   └── salaryAPI.js
│   ├── components/         # Reusable UI components
│   │   ├── Alert.jsx       # Alert/notification component
│   │   ├── Button.jsx      # Button component
│   │   ├── FormInput.jsx   # Form input component
│   │   ├── Modal.jsx       # Modal dialog component
│   │   ├── Navbar.jsx      # Navigation bar
│   │   ├── ProtectedRoutes.jsx # Route protection
│   │   ├── Spinner.jsx     # Loading spinner
│   │   └── Table.jsx       # Data table component
│   ├── context/            # React context providers
│   │   └── AuthContext.jsx # Authentication context
│   ├── hooks/              # Custom React hooks
│   │   ├── authProvider.jsx
│   │   ├── useAuth.js      # Authentication hook
│   │   ├── useDepartments.js
│   │   ├── useEmployees.js
│   │   └── useSalary.js
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx   # Main dashboard
│   │   ├── Login.jsx       # Login page
│   │   ├── Register.jsx    # Registration page
│   │   ├── Employees.jsx   # Employee management
│   │   ├── Departments.jsx # Department management
│   │   ├── Salary.jsx      # Payroll management
│   │   └── Report.jsx      # Reports page
│   ├── utils/              # Utility functions
│   │   ├── constants.js    # Application constants
│   │   ├── formatCurrency.js # Currency formatting
│   │   └── formatDate.js   # Date formatting
│   ├── App.jsx             # Main app component with routing
│   └── main.jsx            # React app entry point
├── public/                 # Static assets
├── index.html              # HTML template
├── vite.config.js          # Vite configuration
└── package.json
```

## Architecture Patterns

### Backend Patterns
- **MVC Architecture**: Controllers handle routes, Models define data, Services contain business logic
- **Middleware Chain**: Authentication → Validation → Route Handler → Error Handler
- **Repository Pattern**: Services abstract database operations from controllers
- **User Isolation**: All data operations are scoped to authenticated user

### Frontend Patterns
- **Component-Based**: Reusable UI components in `/components`
- **Custom Hooks**: Data fetching and state management in `/hooks`
- **Context API**: Global authentication state management
- **Protected Routes**: Authentication-based route access control
- **API Layer**: Centralized API calls in `/api` directory

### Naming Conventions
- **Files**: camelCase for JavaScript files, PascalCase for React components
- **Database**: camelCase for field names, PascalCase for model names
- **Routes**: kebab-case for URL paths, camelCase for parameter names
- **Employee Numbers**: Auto-generated format `EMP0001`, `EMP0002`, etc.
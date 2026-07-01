# Retail Inventory Management System

Full-stack inventory management application with React frontend and PHP backend.

## Features
- Admin login
- Product registration and categories
- Supplier management
- Stock monitoring with low-stock alerts
- Sales receipts and daily sales reporting
- Responsive dashboard analytics

## Setup
1. Install PHP and MySQL.
2. Create a MySQL database named `inventory_app`.
3. Import `database/schema.sql`.
4. Configure `backend/config.php` with your MySQL credentials.
5. Serve the backend from a PHP-enabled web server (e.g., Apache or PHP built-in server).
6. Install frontend dependencies and run the React app.

## Backend
- `backend/config.php`
- `backend/auth.php`
- `backend/api.php`

## Frontend
- `frontend/src/index.js`
- `frontend/src/App.js`
- `frontend/src/pages/LoginPage.js`
- `frontend/src/pages/DashboardPage.js`
- `frontend/src/pages/ProductsPage.js`
- `frontend/src/pages/SuppliersPage.js`
- `frontend/src/pages/SalesPage.js`
- `frontend/src/pages/ReportsPage.js`
- `frontend/src/services/api.js`
- `frontend/src/components/ProtectedRoute.js`

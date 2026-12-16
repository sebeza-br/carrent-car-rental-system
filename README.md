# CarRent – Car Rental Management System

**Student:** Sebeza Mutware Brian  
**Student ID:** 24753  
**Institution:** Adventist University of Central Africa (AUCA)  
**Course:** Web Technology  
**Project:** CarRent – Car Rental Management System

---
## Project Report

The complete CarRent project report is available here:

[View CarRent Final Project Report (PDF)](documentation/CarRent_Final_Project_Report.pdf)

---
## 1. Project Overview

CarRent is a full-stack web-based Car Rental Management System designed to simplify and organize vehicle rental operations.

The system provides two separate frontend applications: a customer application for browsing vehicles and accessing rental services, and an administrative dashboard for managing the rental business.

The backend handles application logic, authentication, data processing and communication with a PostgreSQL database.

The system is developed using React, Java Spring Boot and PostgreSQL.

## 2. Problem Statement

Traditional car rental operations can involve manual processes for managing vehicles, customers, bookings and payments. These processes can make it difficult to maintain organized records and monitor rental activities.

CarRent aims to provide a centralized digital platform that improves the organization and management of car rental operations.

## 3. Project Objectives

The main objectives are to:

- Provide customers with an accessible platform for exploring rental vehicles.
- Organize vehicle and fleet management.
- Support customer registration and authentication.
- Manage rental and booking information.
- Maintain customer, vehicle and payment records.
- Provide administrators with an overview of rental operations.
- Store application data in a PostgreSQL database.

## 4. Main Features

### 4.1 Customer Application

The customer-facing application provides:

- Customer registration and login.
- Browse available vehicles.
- Search and filter vehicles.
- View vehicle information and rental rates.
- View vehicle availability.
- Select rental dates and access booking interfaces.
- Access rental-related information and history.
- Simulated payment selections.

### 4.2 Admin Application

The administrative application provides interfaces for:

- Administrative login.
- Dashboard overview and business statistics.
- Fleet and vehicle management.
- Customer management.
- Booking and rental management.
- Payment information.
- Vehicle availability monitoring.

### 4.3 Backend Services

The backend provides:

- REST API endpoints using Spring Boot.
- Customer registration and authentication.
- Administrator account initialization.
- Password hashing.
- Vehicle management services.
- Customer management services.
- Rental management services.
- Payment management services.
- PostgreSQL database integration.
- Data persistence using Spring Data JPA and Hibernate.

## 5. Technologies Used

| Component | Technology |
|---|---|
| Customer frontend | React, Vite, JavaScript |
| Admin frontend | React, Vite, JavaScript |
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Build tool | Maven |
| API communication | REST / JSON |
| Routing | React Router |

## 6. System Architecture

CarRent follows a three-part architecture:

1. **Customer frontend:** Provides the interface customers use to explore vehicles and access rental services.
2. **Admin frontend:** Provides administrators with interfaces for monitoring and managing rental operations.
3. **Backend:** Handles application logic, authentication, API requests and communication with the database.

The React applications communicate with backend services through HTTP requests and REST API endpoints. The backend processes these requests and interacts with PostgreSQL to store and retrieve application data.

## 7. Project Structure

```text
CarRent/
├── frontend/
│   ├── user/
│   │   ├── public/
│   │   ├── src/
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   └── admin/
│       ├── public/
│       ├── src/
│       ├── package.json
│       └── vite.config.js
│
├── carrent-backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
├── database_setup.sql
├── .gitignore
└── README.md
```

## 8. Database Setup

CarRent uses PostgreSQL as its relational database.

### Step 1: Install PostgreSQL

Install PostgreSQL and make sure the database service is running.

### Step 2: Create the database

Connect to PostgreSQL and execute:

```sql
CREATE DATABASE car_rental_db;
```

### Step 3: Create the database tables

Connect to the newly created `car_rental_db` database and execute the SQL statements in:

`database_setup.sql`

The database setup script defines tables for:

- Admins
- Customers
- Cars
- Rentals
- Payments
- Addresses
- Branches
- Categories
- Car categories
- Maintenance

**Important:** The setup script is intended for a fresh database. Do not execute it against an existing database without checking its contents first.

## 9. Backend Installation and Configuration

### Step 1: Navigate to the backend

From the project root:

```bash
cd carrent-backend
```

### Step 2: Configure database environment variables

Set the database connection details:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/car_rental_db
export DB_USERNAME=postgres
export DB_PASSWORD='your_postgresql_password'
```

Replace the example password with your own PostgreSQL password.

### Step 3: Configure the first administrator account

Set the following environment variables:

```bash
export ADMIN_EMAIL='your_admin_email'
export ADMIN_NAME='Administrator Name'
export ADMIN_PASSWORD='your_admin_password'
```

The application uses these variables to create the first administrator account if the account does not already exist.

The administrator password is hashed before it is stored in the database.

Do not publish real credentials in this repository.

### Step 4: Start the backend

Run:

```bash
./mvnw spring-boot:run
```

The backend runs on:

`http://localhost:8080`

The API base URL is:

`http://localhost:8080/api`

## 10. Customer Frontend Setup

Open a new terminal window.

From the project root, navigate to:

```bash
cd frontend/user
```

Install dependencies:

```bash
npm install
```

Start the customer application:

```bash
npm run dev
```

Open:

`http://localhost:5173`

## 11. Admin Frontend Setup

Open another terminal window.

From the project root, navigate to:

```bash
cd frontend/admin
```

Install dependencies:

```bash
npm install
```

Start the admin application:

```bash
npm run dev
```

Open:

`http://localhost:5174`

## 12. Testing and Verification

The following commands can be used to verify the frontend applications.

### Customer frontend

```bash
cd frontend/user
npm run build
npm run lint
```

### Admin frontend

```bash
cd frontend/admin
npm run build
```

### Backend

From the backend directory:

```bash
./mvnw test
```

A successful build or test run helps verify that the application compiles and that the configured tests pass. It does not by itself verify every feature or integration.

## 13. Important Notes

- PostgreSQL must be running before starting the backend.
- Database credentials must be configured through environment variables.
- Administrator account details must be configured through environment variables.
- The database setup script creates the schema and does not provide existing customer or transaction records.
- Payment processing is simulated and does not represent a live mobile-money payment integration.
- Each frontend has its own dependencies and must be installed separately.
- The backend must be running for frontend features that depend on its API.

## 14. Author Information

**Student:** Sebeza Mutware Brian  
**Student ID:** 24753  
**Institution:** Adventist University of Central Africa (AUCA)  
**Course:** Web Technology  
**Project:** CarRent – Car Rental Management System
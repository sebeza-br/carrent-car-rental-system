# CarRent – Car Rental Management System

**Student Name:** Sebeza Mutware Brian  
**Student ID:** 24753  
**Institution:** Adventist University of Central Africa (AUCA)  
**Course:** Web Technology  
**Project:** CarRent – Car Rental Management System

## 1. Project Overview

CarRent is a full-stack car rental management system designed to simplify vehicle rental operations. It provides a customer-facing application for browsing and booking vehicles and an administrative application for managing the rental business.

The system uses React for the frontend, Spring Boot for backend services, and PostgreSQL for persistent data storage.

## 2. Main Features

### Customer Application
- Customer registration and login.
- Browse available vehicles.
- Search and filter vehicles.
- View vehicle information and rental rates.
- Book vehicles and select rental dates.
- Make simulated payment selections.
- View rental history.

### Admin Application
- Administrative dashboard.
- Fleet and vehicle management.
- Customer management.
- Booking management.
- Payment management.
- Rental statistics and overview.

### Backend
- REST API using Spring Boot.
- Customer authentication and registration.
- Password hashing.
- Vehicle, customer, rental and payment management.
- PostgreSQL database integration.
- Data persistence using Spring Data JPA.

## 3. Technologies Used

| Component | Technology |
|---|---|
| Customer frontend | React, Vite, JavaScript |
| Admin frontend | React, Vite, JavaScript |
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Build tool | Maven |
| API communication | REST / JSON |

## 4. Project Structure

```text
CarRent/
├── frontend/
│   ├── user/
│   └── admin/
├── carrent-backend/
│   ├── src/
│   ├── pom.xml
│   └── mvnw
├── database_setup.sql
├── .gitignore
└── README.md
```

## 5. Database Setup

1. Install PostgreSQL.
2. Create the database:

   ```sql
   CREATE DATABASE car_rental_db;
   ```

3. Connect to the database and execute the provided `database_setup.sql` script.
4. Configure the database environment variables before starting the backend.

The database includes tables for:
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

## 6. Running the Backend

Open a terminal and navigate to:

```bash
cd carrent-backend
```

Set the database environment variables:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/car_rental_db
export DB_USERNAME=postgres
export DB_PASSWORD='your_postgresql_password'
```

Start the Spring Boot application:

```bash
./mvnw spring-boot:run
```

Backend API:

```text
http://localhost:8080/api
```

## 7. Running the Customer Frontend

Open another terminal:

```bash
cd frontend/user
npm install
npm run dev
```

Customer application:

```text
http://localhost:5173
```

## 8. Running the Admin Frontend

Open another terminal:

```bash
cd frontend/admin
npm install
npm run dev
```

Admin application:

```text
http://localhost:5174
```

## 9. System Architecture

The system has three main components:

1. Customer frontend – provides the customer interface.
2. Admin frontend – provides administrative functionality.
3. Spring Boot backend – handles application logic and REST API requests.

Both React applications communicate with the backend, which interacts with PostgreSQL for data storage and retrieval.

## 10. Important Notes

- PostgreSQL must be running before starting the backend.
- Database credentials must be configured using environment variables.
- The database setup script creates the schema; it does not include existing customer or transaction records.
- Payment processing is simulated and does not represent a live mobile-money payment integration.
- Each frontend has its own dependencies and must be installed separately.

## 11. Author

**Sebeza Mutware Brian**  
**Student ID:** 24753  
**AUCA – Adventist University of Central Africa

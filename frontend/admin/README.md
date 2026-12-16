# CarRent – Admin Dashboard

## 1. Project Overview

The CarRent Admin Dashboard is the administrative frontend of the Car Rental Management System. It provides an interface for administrators to monitor and manage car rental operations.

The dashboard is developed using React and Vite.

## 2. Technologies Used

- React
- React DOM
- Vite
- JavaScript
- CSS

## 3. Main Dashboard Features

The administrative application provides interfaces for managing and monitoring the car rental business, including:

- Overview dashboard with business statistics.
- Fleet and vehicle management.
- Customer management.
- Rental and booking management.
- Payment information.
- Vehicle availability monitoring.
- Administrative login interface.

## 4. Project Structure

```text
admin/
├── public/
│   ├── images/
│   ├── admin-login.html
│   └── carrent-data.json
├── src/
│   ├── App.jsx
│   ├── api.js
│   ├── main.jsx
│   └── style.css
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## 5. Installation Requirements

- Node.js
- npm

## 6. Installation Instructions

Navigate to the main project directory:

```bash
cd ~/Downloads/CarRent
```

Navigate to the admin application:

```bash
cd frontend/admin
```

Install the dependencies:

```bash
npm install
```

## 7. Running the Admin Dashboard

Start the development server:

```bash
npm run dev
```

Open the dashboard in your browser:

http://localhost:5174

The Vite configuration uses port 5174 and strict port selection.

## 8. Production Build

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## 9. System Integration

The admin dashboard is part of the CarRent full-stack system.

The complete system consists of:

- Customer frontend developed with React.
- Admin frontend developed with React.
- Backend developed with Java Spring Boot.
- PostgreSQL database.

The admin frontend uses API-related functionality to communicate with backend services.

## 10. Project Information

- **Project:** CarRent – Car Rental Management System
- **Student:** Sebeza Mutware Brian
- **Student ID:** 24753
- **Institution:** Adventist University of Central Africa (AUCA)
- **Course:** Web Technology
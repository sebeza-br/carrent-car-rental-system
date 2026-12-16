# CarRent – Customer Application

## 1. Project Overview

CarRent is a Car Rental Management System designed to help customers explore vehicles and access car rental services through a user-friendly web application.

This folder contains the customer-facing frontend of the CarRent system.

## 2. Technologies Used

- React 19
- React DOM
- React Router DOM
- Vite
- JavaScript
- CSS

## 3. Customer Application Features

The customer frontend provides:

- Customer homepage.
- Vehicle browsing and fleet display.
- Vehicle information and images.
- Vehicle availability calendar.
- Navigation between customer pages.
- Rental-related interfaces.

## 4. Project Structure

```text
user/
├── public/
│   └── images/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── AvailabilityCalendar.jsx
│   ├── AvailabilityCalendar.css
│   ├── CarsPage.jsx
│   ├── api.js
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## 5. Installation Requirements

Install the following before running the application:

- Node.js
- npm

## 6. Installation

Open Terminal and navigate to the project root:

```bash
cd ~/Downloads/CarRent
```

Navigate to the customer frontend:

```bash
cd frontend/user
```

Install the dependencies:

```bash
npm install
```

## 7. Running the Application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in Terminal. The default Vite address is:

http://localhost:5173

## 8. Production Build

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## 9. Code Quality

Run the Oxlint checker:

```bash
npm run lint
```

## 10. System Integration

The customer frontend is part of the larger CarRent system.

The complete system consists of:

- Customer frontend: React.
- Admin frontend: React.
- Backend: Java Spring Boot.
- Database: PostgreSQL.

The backend provides API services for communication between the frontend applications and the database.

Refer to the main project README for complete system configuration.

## 11. Student Information

- **Student:** Sebeza Mutware Brian
- **Student ID:** 24753
- **Institution:** Adventist University of Central Africa (AUCA)
- **Course:** Web Technology
- **Project:** CarRent – Car Rental Management System
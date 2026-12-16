# CarRent frontend — running the customer and admin apps

CarRent currently contains two separate React + Vite applications. Run both during development so you can move between them using the navigation links.

## Requirements
- Node.js compatible with the Vite version in each package
- npm

## Start the customer website
Open a terminal in the `user` folder:

```bash
cd user
npm install
npm run dev
```

Open http://localhost:5173

## Start the admin dashboard
Open a second terminal in the `admin` folder:

```bash
cd admin
npm install
npm run dev
```

Open http://localhost:5174

## Moving between the apps
- On the customer website, use **Admin Portal** to open the admin sign-in page.
- On the admin dashboard, use **Customer website** to open the customer website.
- The admin demo login page currently contains the existing demonstration credentials shown on that page. This is frontend-only demo authentication, not production security.

## Important current limitation
These navigation links connect the two frontends, but they do not yet connect their data. The current user and admin code still uses browser `localStorage` for some accounts and bookings, and the admin car API file still references an older PHP endpoint. We will replace those data flows with the required Spring Boot REST API and database in the backend phase.

# CarRent React Admin Dashboard (starter)

This is a separate React/Vite starter for the CarRent admin dashboard. It reads the same browser `localStorage` keys as the existing HTML project:

- `carRentCurrentUser`
- `carRentUsers`
- `carRentBookings`
- `carRentCars`

The dashboard includes statistics, car cards, add/edit/delete car actions, availability toggles, customer table, booking search and payment-status filtering.

## Run on macOS with VS Code

1. Install Node.js (LTS) from https://nodejs.org if it is not installed.
2. Open this `carrent-react-admin` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install` and wait for it to finish.
5. Run `npm run dev` and open the local URL Vite prints (usually `http://localhost:5173`).

## Connect it to your current project

1. Keep your current working CarRent folder as a backup. This React starter is separate and does not overwrite it.
2. Copy your existing `images` folder into `public/images` (so `public/images/car1.jpg`, `car2.jpg`, etc. exist).
3. Copy your current `admin-login.html` into `public/admin-login.html` if you want the login redirect to use that page. Your existing admin login must set `carRentCurrentUser` in localStorage with `role: "admin"`.
4. Open the React dashboard in the same browser/profile where you have already logged into the existing site. `localStorage` is shared only when the origin (protocol, host and port) is the same. A Vite URL such as port 5173 is a different origin from Live Server, so it will NOT automatically see the old site's saved data. For a quick preview, log in through the React app's matching admin-login page and seed its data there; for real shared data, the app needs a backend/database.

## Important limitations

This is a front-end prototype. `localStorage` data is specific to the browser and origin, and client-side role checks are not secure authentication. Do not use it to protect real customer data or process real payments without a backend and server-side authorization.

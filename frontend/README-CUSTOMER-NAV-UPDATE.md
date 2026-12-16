# CarRent customer website update

## Navigation
- Home
- Fleet
- About
- Contact
- My Account (visible after customer login)

The standalone Services page has been removed. Its vehicle rental, reservation and pickup information is now part of About.

The standalone Payments page has been removed from navigation. Payment method and payment status are now shown alongside each reservation in My Account. The payment step remains part of the booking flow after a customer chooses a vehicle and enters rental details.

## Homepage
The homepage now includes:
- The existing full-width hero and benefits strip
- Featured vehicles with links to the full fleet
- A three-step explanation of the rental process
- A final call to action to explore the fleet

## Demo limitations
Bookings, payment statuses and customer accounts still use browser local storage. Payment is simulated and does not charge real money. Contact enquiries are not sent to a server until a backend is connected.

## Run the customer app
From the `user` folder:

```bash
npm install
npm run dev
```

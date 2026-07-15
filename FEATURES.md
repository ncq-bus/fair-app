# Fair Dashboard and Explore

## Dashboard

After a visitor enters a name and allows location access, Fair App opens a dashboard. It displays the current location on an OpenStreetMap map and offers an **Explore the fair** action. Browser location remains in the browser; it is not sent to the API or saved in MongoDB.

## Explore

Explore presents three sample rides and three shops with their categories, items, and prices. Each shop item has a like button. Likes are saved in the visitor's profile and stay selected after the profile is loaded again.

## Rides and receipts

Selecting a ride opens checkout with two choices:

- **Scan gate QR code** asks for the device camera. Browsers with the Barcode Detector API attempt QR detection; others offer a confirmation fallback after scanning at the ride.
- **Pay in app** opens the application's demo payment flow.

Both choices create a receipt number and save the ride, price, time, and chosen method in the visitor profile. The dashboard displays saved ride receipts.

## Payment limitation

This version deliberately **does not take real payments**. It never requests, transmits, or stores card, wallet, or bank details. A production checkout requires a payment-provider account, server-side payment-intent creation, verified provider webhooks, cancellation/refund handling, tax rules, and security review. Do not treat a demo receipt as proof of a real charge.

## API summary

| Endpoint | Purpose |
| --- | --- |
| `GET /api/explore` | List the ride and shop catalog. |
| `PUT /api/profiles/:name/likes` | Toggle `{ shopId, itemId }` in a profile. |
| `POST /api/profiles/:name/rides/:rideId/purchases` | Create a demo QR or direct checkout receipt. |

The catalog is currently server-side sample data. Profile likes and receipts are stored in MongoDB.

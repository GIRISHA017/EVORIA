# EVORIA mock payment page

Objective: Add a real application page at `src/user dashboard/mock-payment.html` for a user who has just created an event booking. It must submit `POST http://localhost:8080/payments` using `{ bookingId, paymentMethod: "CREDIT_CARD" }` and render the returned random transaction ID and payment ID.

Audience: EVORIA users confirming an event booking. This is an explicitly mock payment only; no sensitive card fields, QR codes, or payment-provider branding.

Aesthetic: Match the existing dark EVORIA dashboard: deep violet/near-black, rounded cards, Plus Jakarta Sans and JetBrains Mono, small amber accent. Keep it compact and trustworthy, not a generic checkout.

Structure: booking summary; one clear mock-payment explanation; a single `Complete mock payment` button; success area populated after the backend returns. Read `bookingId` from the URL query string. Include back-to-bookings navigation. Include `../config.js` before the page script.

Typography/colors: Reuse the existing project visual conventions. No new assets or external images.

Memorable detail: A slim status rail/step indicator that changes from `Mock payment ready` to `Payment recorded` after success.

Implementation: Create both `mock-payment.html` and `mock-payment.js` in the output directory. Use safe text rendering. Show useful errors from a failed response. Do not change unrelated files.

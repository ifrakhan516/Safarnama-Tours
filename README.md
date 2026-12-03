# Safarnama Tours

A responsive tour-booking website built with React, TypeScript, Vite, Express and SQLite. It includes public destination and tour pages, account and booking flows, enquiry forms, a customer area, and a staff workspace with 20 module entry points.

## Run locally

Requirements: Node.js 22.13+ and npm.

```powershell
npm install
npm run dev
```

The Vite site runs at `http://localhost:5173`; its API runs at `http://127.0.0.1:3001`. The SQLite database is created automatically at `data/safarnama.sqlite` and populated with the sample tour packages from the project brief.

Build the production frontend with `npm run build`. Start only the API with `npm run start:api`.

## Demo administrator

- Admin page: `http://localhost:5173/admin`
- Email: `admin@safarnamatours.pk`
- Password: `SafarnamaAdmin2026!`

Override the seeded admin credentials with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Set a private `JWT_SECRET` before deploying. Keep real credentials out of source control.

Customers can create an account at `/register`. Booking and enquiry requests are saved to SQLite. Signed-in customers can view bookings in `/account/bookings` and save their contact profile in `/account/profile`.

## Included workflows and limitations

- The five-step booking process records a booking request and reference; it does not charge a payment method. There are no monthly payment-service fees in this manual setup. Banks or wallet providers may still charge their normal transfer fees.
- Manual bank transfer, JazzCash, and Easypaisa instructions appear only after the corresponding details are configured in `.env`. Until then, customers can choose to arrange payment with an advisor. Customers can submit a transaction reference, and staff can mark the payment verified or rejected in the admin booking view.
- No card processor or payment gateway is integrated. Do not ask customers to enter card details on the site.
- SMTP email and WhatsApp Cloud API notifications are supported when configured below. SMS, Google sign-in, document uploads, live visa data, maps, and PDF invoices still need external credentials/services and are not enabled.
- Customers must explicitly opt in before a request can trigger WhatsApp. Leaving the checkbox clear does not block the booking or enquiry.
- The admin workspace includes booking status updates, a live enquiry inbox with status tracking and CSV export, plus module-specific fields and searchable create/edit/archive/CSV operations for other modules. Those other module records are generic data and are not yet connected to all live business entities or workflows.
- English is the default interface. Static Urdu and Arabic translations cover the public pages and customer-facing booking/account flows; choosing Urdu or Arabic also switches page direction and typography. Some system-generated messages and staff/admin screens may remain in English. These are draft translations and should be reviewed by fluent speakers before launch.
- Tour rates and company details are sample values from the supplied project document and must be confirmed by Safarnama Tours.

## Data and configuration

The local database contains users, sample packages, bookings, enquiries, newsletter subscriptions, and admin module records. The SQLite database is local runtime data and should not be committed or shared if it contains customer information.

Copy `.env.example` to `.env` and set credentials locally; never commit `.env`.

### Manual payment instructions

Set `PAYMENT_ACCOUNT_NAME` with the account holder's name. Bank transfer is shown when `PAYMENT_BANK_NAME` and either `PAYMENT_ACCOUNT_NUMBER` or `PAYMENT_IBAN` are also set. JazzCash and Easypaisa are shown when their respective `PAYMENT_JAZZCASH_NUMBER` or `PAYMENT_EASYPAISA_NUMBER` and `PAYMENT_ACCOUNT_NAME` are set. Leave an option's values blank to hide it. Enter real payment details only in the local `.env` file.

A booking without a submitted transaction reference is marked `Awaiting payment`. A booking with a reference is marked `Pending verification`; staff can then set it to `Verified` or `Rejected` in the admin area. Payment verification is manual and does not call a bank or wallet API.

### SMTP email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, and `SMTP_FROM`. If the SMTP server requires authentication, also set both `SMTP_USER` and `SMTP_PASS`. Set `NOTIFICATION_EMAIL` to receive internal booking and enquiry alerts. The API sends a confirmation to the customer and reports each notification's delivery status; a delivery failure does not delete the saved request.

### WhatsApp Cloud API

Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_GRAPH_API_VERSION` (for example, the current supported `vNN.N` version from Meta). Create and approve message templates in Meta, then set `WHATSAPP_TEMPLATE_BOOKING_REQUEST`, `WHATSAPP_TEMPLATE_ENQUIRY_RECEIVED`, and `WHATSAPP_TEMPLATE_LANGUAGE_CODE` to the exact approved template names and language code.

Templates must have body parameters in this order:

- Booking request: customer name, request reference, package title, departure date, estimated total.
- Enquiry received: customer name, request reference, destination (or “your trip”).

WhatsApp is attempted only when the customer checks the optional consent box and provides a valid phone number. Test delivery with provider-approved recipients and templates before launch.

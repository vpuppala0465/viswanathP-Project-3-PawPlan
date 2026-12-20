# PawPlan

An online booking app for Happy Tails Pet Spa, built for WEB803 Project 3 (Task 3).

## Stack

- **Client:** React 18, React Router 6, React-Bootstrap with Bootstrap 4, Axios, Font Awesome
- **Server:** Node.js, Express, Mongoose, Nodemailer
- **Database:** MongoDB

## Progress

- [x] Phase 1: project setup, services and locations API, home, services and locations pages
- [x] Phase 2: customer sign up and log in (JWT, bcrypt)
- [x] Phase 3: pet profiles
- [x] Phase 4: online booking with open time slots, my bookings and cancel
- [x] Phase 5: staff dashboard (daily schedule by groomer, check-in, pet details, manage services)
- [x] Phase 6: confirmation, cancellation and reminder emails, and production setup for Render

## Run locally

Requires Node 18+ and a running MongoDB.

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm start
```

In a second terminal:

```bash
cd client
npm install
npm start
```

The API runs on http://localhost:8082 and the React app proxies `/api` to it.

## API

| Method | Route | Description |
|---|---|---|
| GET | `/api/services` | List services (optional `?category=Grooming` or `Daycare`) |
| GET | `/api/services/:id` | Get one service |
| POST | `/api/services` | Create a service (staff only) |
| PUT | `/api/services/:id` | Update a service (staff only) |
| DELETE | `/api/services/:id` | Delete a service (staff only) |
| GET | `/api/locations` | List spa locations |
| POST | `/api/auth/register` | Create a customer account, returns a JWT |
| POST | `/api/auth/login` | Log in, returns a JWT |
| GET | `/api/auth/me` | Current user (needs `Authorization: Bearer <token>`) |
| PUT | `/api/auth/me` | Update name and phone |
| GET | `/api/pets` | List the logged-in owner's pets |
| GET | `/api/pets/:id` | Get one of the owner's pets |
| POST | `/api/pets` | Add a pet |
| PUT | `/api/pets/:id` | Update a pet |
| DELETE | `/api/pets/:id` | Delete a pet |
| POST | `/api/pets/:id/vaccines` | Add a vaccine record |
| DELETE | `/api/pets/:id/vaccines/:vaccineId` | Remove a vaccine record |
| GET | `/api/groomers` | List groomers (optional `?location=<id>`) |
| GET | `/api/bookings/availability` | Open time slots for `?service=<id>&location=<id>&groomer=<id or any>&date=YYYY-MM-DD` |
| GET | `/api/bookings` | List the logged-in customer's bookings |
| POST | `/api/bookings` | Book a slot: `service`, `pet`, `location`, `groomer`, `date`, `time`, `notes` |
| PUT | `/api/bookings/:id/cancel` | Cancel an upcoming booking |
| GET | `/api/staff/schedule` | Day schedule, groomers and counts for `?location=<id>&date=YYYY-MM-DD` (staff only) |
| PUT | `/api/staff/bookings/:id/status` | Set `status` to `checked-in`, `completed`, `cancelled` or back to `booked` (staff only) |

## How booking works

- Each location has opening hours per weekday; closed days are grayed out in the calendar.
- Slots start every 30 minutes and must fit the service length before closing time. Customers can book from 1 hour to 60 days ahead.
- Grooming books a groomer. A slot is open only if the chosen groomer (or any groomer for "Any groomer") has no overlapping booking.
- Daycare has no groomer; each location takes a set number of daycare dogs at a time.
- The server checks the slot again when the booking is saved, so two customers cannot take the same time.
- A pet cannot have two appointments that overlap.

## Staff dashboard

`npm run seed` also creates a staff account from `STAFF_EMAIL` and `STAFF_PASSWORD` in `server/.env` (see `.env.example`). Staff who log in go to `/staff`:

- Pick a location and day to see the grooming schedule by groomer, the daycare list and cancellations.
- Counts for appointments, checked in, open groomer slots and cancellations.
- Click a booking to see the pet, care notes, vaccines (expired ones in red) and owner contact, then check in, complete, cancel or restore it.
- `/staff/services` adds, edits and deletes services.

## Emails

The server emails the customer with Nodemailer:

- a confirmation when a booking is made,
- a notice when the customer or staff cancel it,
- a reminder about 24 hours before the visit (checked every 15 minutes; set `REMINDERS=off` to stop it).

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` in `server/.env` to send real mail (for example a Gmail app password, SendGrid or Mailtrap). With no `SMTP_HOST`, emails are not sent; the server logs each one to the console instead, so the app still works locally.

## Deploy (Render + MongoDB Atlas)

In production the Express server also serves the built React app, so the whole site runs as one Render web service with an https address.

1. Create a free MongoDB Atlas cluster, add a database user, allow access from anywhere (`0.0.0.0/0`) and copy the connection string.
2. Load the services, locations, groomers and staff account into Atlas from your computer:

   ```bash
   cd server
   DATABASE="<atlas connection string>" npm run seed
   ```

3. On Render, choose **New > Blueprint**, pick this GitHub repo and Render reads `render.yaml`. Enter `DATABASE` (and the `SMTP_*` values if you want real email) when asked.
4. Render runs `npm run build` (installs both apps and builds the client) and `npm start`. The site is live at `https://<service-name>.onrender.com`.

`TZ` is set to `America/Los_Angeles` in `render.yaml` because booking times are worked out in the server's local time and the spa is in California.

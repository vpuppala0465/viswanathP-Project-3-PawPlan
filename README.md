# PawPlan

An online booking app for Happy Tails Pet Spa, built for WEB803 Project 3 (Task 3).

## Stack

- **Client:** React 18, React Router 6, React-Bootstrap with Bootstrap 4, Axios, Font Awesome
- **Server:** Node.js, Express, Mongoose
- **Database:** MongoDB

## Progress

- [x] Phase 1: project setup, services and locations API, home, services and locations pages
- [ ] Phase 2: customer sign up and log in (JWT, bcrypt)
- [ ] Phase 3: pet profiles
- [ ] Phase 4: online booking with open time slots
- [ ] Phase 5: staff dashboard
- [ ] Phase 6: email confirmations and deployment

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
| POST | `/api/services` | Create a service |
| PUT | `/api/services/:id` | Update a service |
| DELETE | `/api/services/:id` | Delete a service |
| GET | `/api/locations` | List spa locations |

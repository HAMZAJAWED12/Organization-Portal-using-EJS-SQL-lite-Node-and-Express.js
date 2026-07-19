# Event Manager – Organization Portal

A full-stack event management web application built with Node.js, Express, EJS and SQLite, developed as coursework for CM2040: Databases, Networks and the Web (University of London). Organisers create and publish events; attendees browse published events and book tickets.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Build the database** (creates `database.db` from the schema in `db/db_schema.sql`; requires the `sqlite3` command-line tool)

   ```bash
   npm run build-db        # macOS / Linux
   npm run build-db-win    # Windows
   ```

3. **Start the application**

   ```bash
   npm start
   ```

4. Open <http://localhost:3000> in your browser.

To reset the database, run `npm run clean-db` (or `clean-db-win` on Windows) and then `build-db` again.

## Project structure

```
├── index.js                 # Express app: middleware, DB connection, route mounting
├── package.json
├── db/
│   └── db_schema.sql        # settings, events and bookings tables + seed data
├── routes/
│   ├── organiser.js         # organiser dashboard, event CRUD, publish, bookings, settings
│   └── attendee.js          # attendee home, event pages, ticket booking
├── views/
│   └── *.ejs                # EJS templates (layout.ejs + page views)
└── public/
    └── main.css             # static assets served by Express
```

## Libraries used

- `express` – web server and routing (`express.urlencoded` handles form parsing)
- `ejs` – templating engine
- `express-ejs-layouts` – shared layout template support
- `sqlite3` – embedded SQL database

All dependencies are listed in `package.json`.

## Features

**Organiser**

- Dashboard with site name and description, editable via a site settings page
- Full event lifecycle: create drafts, edit them, publish, and delete events
- Two ticket types per event (full price and concession), each with its own quantity and price
- View all bookings across events, with remaining ticket counts

**Attendee**

- Browse published events, sorted by date
- Book tickets: single booking (1 full price) or 2-person booking (1 full price + 1 concession)
- Duplicate booking prevention – one booking per student ID per event, enforced in the app and by a database `UNIQUE` constraint
- Live remaining-ticket counts and validation messages on the booking page

**UI**

- Bootstrap-styled responsive layout with a shared header, footer and navigation

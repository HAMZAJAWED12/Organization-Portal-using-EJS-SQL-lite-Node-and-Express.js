# Event Manager – CM2040 Coursework

This is a full-stack web application developed as part of the CM2040: Databases, Networks and the Web module. It allows organisers to create and manage events, and attendees to book tickets.

---

##  Setup Instructions

Follow the steps below to install and run the application:

1. **Install dependencies**  
   Open a terminal in the project folder and run:
   ```bash
   npm install
   ```

2. **Build the database**  
   This creates the necessary tables using the schema provided:
   ```bash
   npm run build-db
   ```

3. **Start the application**  
   Once setup is complete, launch the server:
   ```bash
   npm start
   ```

4. **Visit the app**  
   Open your browser and go to:
   ```
   http://localhost:3000
   ```

---

##  Project Structure

```
MyMid/
├── index.js
├── package.json
├── db_schema.sql
├── README.md
├── /routes
│   ├── organiser.js
│   └── attendee.js
├── /views
│   └── *.ejs (UI templates)
├── /public
│   └── styles.css (optional)
```

---

##  Libraries Used

- `express` – Server routing
- `ejs` – Templating engine
- `sqlite3` – Embedded SQL database
- `express-session` – Session management
- `body-parser` – Form data parsing
- `express-ejs-layouts` – Layout template support
- `nodemon` – (for development only)

All packages are listed in `package.json`.

---

##  Features & Extensions

- View remaining ticket counts
- 2-person booking support (1 full + 1 concession)
- Real-time price updates
- Duplicate booking prevention
- Fully styled organiser dashboard
- View all bookings (organiser only)
- Clean UI/UX with animations, footer, and mobile responsiveness

---

© 2025 Hamza Jawed. All rights reserved.

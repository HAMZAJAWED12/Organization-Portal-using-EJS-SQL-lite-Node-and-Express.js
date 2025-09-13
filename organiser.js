const express = require('express');
const router = express.Router();

/**
 * GET /organiser
 * Loads organiser dashboard with site settings
 */
router.get('/', (req, res) => {
    global.db.get("SELECT * FROM settings LIMIT 1", (err, settings) => {
        if (err) return res.sendStatus(500);
        res.render('organiser_dashboard', { settings });
    });
});

/**
 * GET /organiser/published
 * Displays all published events with booking stats
 */
router.get('/published', (req, res) => {
    const query = `
        SELECT e.*, 
        COALESCE(SUM(b.full_price_qty), 0) AS full_booked,
        COALESCE(SUM(b.concession_qty), 0) AS concession_booked
        FROM events e
        LEFT JOIN bookings b ON e.id = b.event_id
        WHERE e.status = 'published'
        GROUP BY e.id
        ORDER BY e.event_date ASC
    `;
    global.db.all(query, (err, events) => {
        if (err) return res.sendStatus(500);
        res.render('organiser_published', { events, createdId: req.query.created || null });
    });
});

/**
 * GET /organiser/drafts
 * Displays all draft events with optional publish success message
 */
router.get('/drafts', (req, res) => {
    const query = `
        SELECT e.*, 
        COALESCE(SUM(b.full_price_qty), 0) AS full_booked,
        COALESCE(SUM(b.concession_qty), 0) AS concession_booked
        FROM events e
        LEFT JOIN bookings b ON e.id = b.event_id
        WHERE e.status = 'draft'
        GROUP BY e.id
        ORDER BY e.date_created DESC
    `;
    global.db.all(query, (err, events) => {
        if (err) return res.sendStatus(500);
        res.render('organiser_drafts', {
            events,
            publishedId: req.query.published || null,
            createdId: req.query.created || null
        });
    });
});

/**
 * GET /organiser/create
 * Show the event creation form
 */
router.get('/create', (req, res) => {
    res.render('organiser_create_event', { query: req.query });
});

/**
 * POST /organiser/create
 * Save new event as draft or publish
 */
router.post('/create', (req, res) => {
    const {
        title,
        description,
        event_date,
        full_price_count,
        full_price_amount,
        concession_count,
        concession_amount,
        action
    } = req.body;

    const status = action === 'publish' ? 'published' : 'draft';
    const datePublished = status === 'published' ? ", date_published = DATETIME('now')" : "";

    const query = `
        INSERT INTO events (
            title, description, event_date,
            full_price_count, full_price_amount,
            concession_count, concession_amount,
            status, date_created, date_modified${datePublished ? ", date_published" : ""}
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, DATETIME('now'), DATETIME('now')${datePublished ? ", DATETIME('now')" : ""})
    `;

    const params = [
        title,
        description,
        event_date,
        parseInt(full_price_count),
        parseFloat(full_price_amount),
        parseInt(concession_count),
        parseFloat(concession_amount),
        status
    ];

    global.db.run(query, params, function(err) {
        if (err) return res.sendStatus(500);
        const redirectTo = status === 'published' ? '/organiser/published?created=' : '/organiser/drafts?created=';
        res.redirect(redirectTo + this.lastID);
    });
});

/**
 * GET /organiser/edit/:id
 * Opens event editor
 */
router.get('/edit/:id', (req, res) => {
    const query = `SELECT * FROM events WHERE id=?`;
    global.db.get(query, [req.params.id], (err, event) => {
        if (err) return res.sendStatus(500);
        res.render('organiser_edit_event', { event, query: req.query });
    });
});

/**
 * POST /organiser/edit/:id
 * Updates event information
 */
router.post('/edit/:id', (req, res) => {
    const {
        title,
        description,
        event_date,
        full_price_count,
        full_price_amount,
        concession_count,
        concession_amount
    } = req.body;

    const query = `
        UPDATE events SET
        title=?, description=?, event_date=?, date_modified=DATETIME('now'),
        full_price_count=?, full_price_amount=?,
        concession_count=?, concession_amount=?
        WHERE id=?
    `;

    const params = [
        title,
        description,
        event_date,
        parseInt(full_price_count),
        parseFloat(full_price_amount),
        parseInt(concession_count),
        parseFloat(concession_amount),
        req.params.id
    ];

    global.db.run(query, params, (err) => {
        if (err) return res.sendStatus(500);
        res.redirect('/organiser');
    });
});

/**
 * POST /organiser/publish/:id
 * Publishes a draft event
 */
router.post('/publish/:id', (req, res) => {
    const query = `UPDATE events SET status='published', date_published=DATETIME('now') WHERE id=?`;
    global.db.run(query, [req.params.id], (err) => {
        if (err) return res.sendStatus(500);
        res.redirect(`/organiser/drafts?published=${req.params.id}`);
    });
});

/**
 * POST /organiser/delete/:id
 * Deletes event and cascades related bookings
 */
router.post('/delete/:id', (req, res) => {
    const query = `DELETE FROM events WHERE id=?`;
    global.db.run(query, [req.params.id], (err) => {
        if (err) {
            console.error(" DELETE error:", err.message);
            return res.sendStatus(500);
        }
        res.redirect('/organiser');
    });
});

/**
 * GET /organiser/settings
 * Loads site name and description settings
 */
router.get('/settings', (req, res) => {
    global.db.get("SELECT * FROM settings LIMIT 1", (err, settings) => {
        if (err) return res.sendStatus(500);
        res.render('organiser_settings', { settings });
    });
});

/**
 * POST /organiser/settings
 * Saves updated settings
 */
router.post('/settings', (req, res) => {
    const { site_name, site_description } = req.body;
    const query = `UPDATE settings SET site_name=?, site_description=? WHERE id=1`;
    global.db.run(query, [site_name, site_description], (err) => {
        if (err) return res.sendStatus(500);
        res.redirect('/organiser');
    });
});

/**
 * GET /organiser/bookings
 * Displays all attendee bookings with event names
 */
router.get('/bookings', (req, res) => {
    const query = `
      SELECT b.*, e.title AS event_title
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      ORDER BY b.id DESC
    `;
    global.db.all(query, [], (err, rows) => {
      if (err) return res.sendStatus(500);
      res.render('organiser_bookings', { bookings: rows });
    });
  });
  
module.exports = router;

const express = require('express');
const router = express.Router();

/**
 * GET /attendee
 */
router.get('/', (req, res) => {
  const query = `
    SELECT e.*, COALESCE(SUM(b.full_price_qty), 0) AS full_booked,
                 COALESCE(SUM(b.concession_qty), 0) AS concession_booked
    FROM events e
    LEFT JOIN bookings b ON e.id = b.event_id
    WHERE e.status = 'published'
    GROUP BY e.id
    ORDER BY e.event_date ASC
  `;
  global.db.all(query, [], (err, events) => {
    if (err) return res.sendStatus(500);
    global.db.get("SELECT * FROM settings LIMIT 1", (err2, settings) => {
      if (err2) return res.sendStatus(500);
      res.render('attendee_home', { events, settings });
    });
  });
});

/**
 * GET /attendee/event/:id
 */
router.get('/event/:id', (req, res) => {
  const eventId = req.params.id;
  const eventQuery = `SELECT * FROM events WHERE id = ?`;
  const statsQuery = `
    SELECT COALESCE(SUM(full_price_qty), 0) AS fullBooked,
           COALESCE(SUM(concession_qty), 0) AS concessionBooked
    FROM bookings WHERE event_id = ?
  `;

  global.db.get(eventQuery, [eventId], (err, event) => {
    if (err || !event) return res.sendStatus(404);
    global.db.get(statsQuery, [eventId], (err2, stats) => {
      if (err2) return res.sendStatus(500);
      res.render('attendee_event', {
        event,
        fullBooked: stats.fullBooked,
        concessionBooked: stats.concessionBooked,
        query: req.query
      });
    });
  });
});

/**
 * POST /attendee/event/:id/book
 */
router.post('/event/:id/book', (req, res) => {
  const eventId = req.params.id;
  const {
    attendee_name,
    email,
    student_id,
    num_people,
    second_name,
    second_phone
  } = req.body;

  if (!attendee_name || !email || !student_id || !num_people) {
    return res.redirect(`/attendee/event/${eventId}?error=Missing+required+fields`);
  }

  const num = parseInt(num_people);
  if (![1, 2].includes(num)) {
    return res.redirect(`/attendee/event/${eventId}?error=Invalid+number+of+people`);
  }

  global.db.get(`SELECT COUNT(*) AS count FROM bookings WHERE event_id = ? AND student_id = ?`, [eventId, student_id], (err, row) => {
    if (err) return res.sendStatus(500);
    if (row.count > 0) {
      return res.redirect(`/attendee/event/${eventId}?error=Student+ID+already+used`);
    }

    // ✅ Proper deduction logic
    const full_price_qty = 1;
    const concession_qty = (num === 2 ? 1 : 0);

    const checkEvent = `
      SELECT 
        full_price_count - IFNULL(SUM(b.full_price_qty), 0) AS full_left,
        concession_count - IFNULL(SUM(b.concession_qty), 0) AS concession_left
      FROM events e
      LEFT JOIN bookings b ON e.id = b.event_id
      WHERE e.id = ?
    `;

    global.db.get(checkEvent, [eventId], (err2, stats) => {
      if (err2) return res.sendStatus(500);

      const fullAvailable = stats.full_left || 0;
      const concessionAvailable = stats.concession_left || 0;

      if (num === 1 && fullAvailable < 1) {
        return res.redirect(`/attendee/event/${eventId}?error=No+full+price+tickets+available`);
      }

      if (num === 2 && (fullAvailable < 1 || concessionAvailable < 1)) {
        return res.redirect(`/attendee/event/${eventId}?error=Not+enough+tickets+for+2+people`);
      }

      const insert = `
        INSERT INTO bookings (
          event_id, attendee_name, email, student_id,
          full_price_qty, concession_qty, second_name, second_phone
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        eventId, attendee_name, email, student_id,
        full_price_qty, concession_qty,
        concession_qty ? second_name : null,
        concession_qty ? second_phone : null
      ];

      global.db.run(insert, values, (err3) => {
        if (err3) return res.sendStatus(500);
        res.redirect(`/attendee/event/${eventId}?booked=1&people=${num}`);
      });
    });
  });
});

module.exports = router;

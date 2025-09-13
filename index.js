const express = require('express');
const app = express();
const port = 3000;
const bodyParser = require("body-parser");

app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
const expressLayouts = require('express-ejs-layouts');
app.use(expressLayouts);
app.set('layout', 'layout');
app.use(express.static(__dirname + '/public'));

const sqlite3 = require('sqlite3').verbose();
global.db = new sqlite3.Database('./database.db', function(err) {
    if (err) {
        console.error(err);
        process.exit(1);
    } else {
        console.log("Database connected");
        global.db.run("PRAGMA foreign_keys=ON");
    }
});

const organiserRoutes = require('./routes/organiser');
const attendeeRoutes = require('./routes/attendee');

app.use('/organiser', organiserRoutes);
app.use('/attendee', attendeeRoutes);

app.get('/', (req, res) => {
    res.render('index');
});

app.listen(port, () => {
    console.log(`Event Manager running at http://localhost:${port}`);
});

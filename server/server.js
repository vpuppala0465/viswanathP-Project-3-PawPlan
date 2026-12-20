require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { startReminders } = require('./app/utils/reminders.js');

const app = express();
app.use(cors(process.env.CLIENT_URL ? { origin: process.env.CLIENT_URL.split(',') } : {}));
app.use(express.json());

app.use('/api/auth', require('./app/routes/auth.router.js'));
app.use('/api/services', require('./app/routes/service.router.js'));
app.use('/api/locations', require('./app/routes/location.router.js'));
app.use('/api/pets', require('./app/routes/pet.router.js'));
app.use('/api/groomers', require('./app/routes/groomer.router.js'));
app.use('/api/bookings', require('./app/routes/booking.router.js'));
app.use('/api/staff', require('./app/routes/staff.router.js'));

const clientBuild = path.join(__dirname, '..', 'client', 'build');
if (process.env.NODE_ENV === 'production' && fs.existsSync(clientBuild)) {
    app.use(express.static(clientBuild));
    app.use((req, res, next) => {
        if (req.method !== 'GET' || req.path.startsWith('/api')) {
            return next();
        }
        res.sendFile(path.join(clientBuild, 'index.html'));
    });
}

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

const port = process.env.PORT || 8082;

mongoose.connect(process.env.DATABASE)
    .then(() => {
        console.log('Mongoose connection open');
        app.listen(port, () => console.log(`PawPlan API listening on http://localhost:${port}`));
        if (process.env.REMINDERS !== 'off') {
            startReminders();
        }
    })
    .catch((err) => {
        console.log(`Connection error: ${err.message}`);
        process.exit(1);
    });

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./app/routes/auth.router.js'));
app.use('/api/services', require('./app/routes/service.router.js'));
app.use('/api/locations', require('./app/routes/location.router.js'));
app.use('/api/pets', require('./app/routes/pet.router.js'));
app.use('/api/groomers', require('./app/routes/groomer.router.js'));
app.use('/api/bookings', require('./app/routes/booking.router.js'));
app.use('/api/staff', require('./app/routes/staff.router.js'));

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

const port = process.env.PORT || 8082;

mongoose.connect(process.env.DATABASE)
    .then(() => {
        console.log('Mongoose connection open');
        app.listen(port, () => console.log(`PawPlan API listening on http://localhost:${port}`));
    })
    .catch((err) => {
        console.log(`Connection error: ${err.message}`);
        process.exit(1);
    });

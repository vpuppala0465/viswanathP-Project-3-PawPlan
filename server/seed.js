require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Service = require('./app/models/service.model.js');
const Location = require('./app/models/location.model.js');
const Groomer = require('./app/models/groomer.model.js');
const User = require('./app/models/user.model.js');
const { services, locations, groomers } = require('./seed-data.json');

async function seedStaff() {
    const email = (process.env.STAFF_EMAIL || '').toLowerCase();
    const password = process.env.STAFF_PASSWORD;
    if (!email || !password) {
        console.log('STAFF_EMAIL and STAFF_PASSWORD are not set, so no staff account was created');
        return;
    }
    const hash = await bcrypt.hash(password, 10);
    await User.findOneAndUpdate(
        { email },
        { name: process.env.STAFF_NAME || 'Front Desk', email, password: hash, role: 'staff' },
        { upsert: true, runValidators: true }
    );
    console.log(`Staff account ready: ${email}`);
}

async function seed() {
    await mongoose.connect(process.env.DATABASE);
    await Service.deleteMany({});
    await Location.deleteMany({});
    await Groomer.deleteMany({});
    await Service.insertMany(services);
    const savedLocations = await Location.insertMany(locations);
    const locationIds = Object.fromEntries(savedLocations.map((location) => [location.name, location._id]));
    await Groomer.insertMany(groomers.map((groomer) => ({ ...groomer, location: locationIds[groomer.location] })));
    console.log(`Seeded ${services.length} services, ${locations.length} locations and ${groomers.length} groomers`);
    await seedStaff();
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.log(err.message);
    process.exit(1);
});

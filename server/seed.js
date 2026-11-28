require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('./app/models/service.model.js');
const Location = require('./app/models/location.model.js');
const { services, locations } = require('./seed-data.json');

async function seed() {
    await mongoose.connect(process.env.DATABASE);
    await Service.deleteMany({});
    await Location.deleteMany({});
    await Service.insertMany(services);
    await Location.insertMany(locations);
    console.log(`Seeded ${services.length} services and ${locations.length} locations`);
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.log(err.message);
    process.exit(1);
});

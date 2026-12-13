require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('./app/models/service.model.js');
const Location = require('./app/models/location.model.js');
const Groomer = require('./app/models/groomer.model.js');
const { services, locations, groomers } = require('./seed-data.json');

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
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.log(err.message);
    process.exit(1);
});

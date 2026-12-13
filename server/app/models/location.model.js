const mongoose = require('mongoose');

const dayHoursSchema = new mongoose.Schema({
    day: { type: Number, min: 0, max: 6, required: true },
    open: { type: String, match: /^\d{2}:\d{2}$/ },
    close: { type: String, match: /^\d{2}:\d{2}$/ },
    closed: { type: Boolean, default: false }
}, { _id: false });

const locationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    phone: { type: String, required: true },
    hours: { type: String, required: true },
    openingHours: [dayHoursSchema],
    daycareCapacity: { type: Number, min: 0, default: 10 }
}, { timestamps: true });

module.exports = mongoose.model('Location', locationSchema);

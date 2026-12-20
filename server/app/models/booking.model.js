const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true },
    groomer: { type: mongoose.Schema.Types.ObjectId, ref: 'Groomer' },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: ['booked', 'checked-in', 'completed', 'cancelled'], default: 'booked' },
    cancelledAt: Date,
    reminderSentAt: Date
}, { timestamps: true });

bookingSchema.index({ location: 1, start: 1 });
bookingSchema.index({ groomer: 1, start: 1 });

module.exports = mongoose.model('Booking', bookingSchema);

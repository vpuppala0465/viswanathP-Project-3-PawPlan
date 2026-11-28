const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ['Grooming', 'Daycare'], required: true },
    petType: { type: String, enum: ['Dog', 'Cat', 'Dog & Cat'], required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 15 },
    image: String
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);

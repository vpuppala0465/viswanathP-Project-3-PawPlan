const mongoose = require('mongoose');

const groomerSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
    specialty: { type: String, trim: true },
    photo: { type: String, trim: true },
    active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Groomer', groomerSchema);

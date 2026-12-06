const mongoose = require('mongoose');

const vaccineSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    given: { type: Date, required: true },
    expires: { type: Date, required: true }
});

const petSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    species: { type: String, enum: ['Dog', 'Cat'], required: true },
    breed: { type: String, trim: true },
    size: { type: String, enum: ['Small', 'Medium', 'Large'], default: 'Medium' },
    age: { type: Number, min: 0, max: 40 },
    weight: { type: Number, min: 0 },
    careNotes: { type: String, trim: true },
    photo: { type: String, trim: true },
    vaccines: [vaccineSchema]
}, { timestamps: true });

module.exports = mongoose.model('Pet', petSchema);

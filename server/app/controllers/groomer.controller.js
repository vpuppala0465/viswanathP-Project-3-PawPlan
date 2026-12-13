const mongoose = require('mongoose');
const Groomer = require('../models/groomer.model.js');

exports.findAll = async (req, res) => {
    try {
        const filter = { active: true };
        if (req.query.location) {
            if (!mongoose.isValidObjectId(req.query.location)) {
                return res.json([]);
            }
            filter.location = req.query.location;
        }
        const groomers = await Groomer.find(filter).sort({ name: 1 });
        res.json(groomers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

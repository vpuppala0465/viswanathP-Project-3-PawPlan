const express = require('express');
const bookings = require('../controllers/booking.controller.js');
const { requireAuth } = require('../middleware/auth.js');

const router = express.Router();

router.get('/availability', bookings.availability);
router.get('/', requireAuth, bookings.findMine);
router.post('/', requireAuth, bookings.create);
router.put('/:id/cancel', requireAuth, bookings.cancel);

module.exports = router;

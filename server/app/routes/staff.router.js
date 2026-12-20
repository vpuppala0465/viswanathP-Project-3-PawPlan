const express = require('express');
const staff = require('../controllers/staff.controller.js');
const { requireAuth, requireStaff } = require('../middleware/auth.js');

const router = express.Router();

router.use(requireAuth, requireStaff);
router.get('/schedule', staff.schedule);
router.put('/bookings/:id/status', staff.updateStatus);

module.exports = router;

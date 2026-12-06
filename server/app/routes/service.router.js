const express = require('express');
const services = require('../controllers/service.controller.js');
const { requireAuth, requireStaff } = require('../middleware/auth.js');

const router = express.Router();

router.get('/', services.findAll);
router.get('/:id', services.findOne);
router.post('/', requireAuth, requireStaff, services.create);
router.put('/:id', requireAuth, requireStaff, services.update);
router.delete('/:id', requireAuth, requireStaff, services.delete);

module.exports = router;

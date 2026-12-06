const express = require('express');
const auth = require('../controllers/auth.controller.js');
const { requireAuth } = require('../middleware/auth.js');

const router = express.Router();

router.post('/register', auth.register);
router.post('/login', auth.login);
router.get('/me', requireAuth, auth.me);
router.put('/me', requireAuth, auth.updateMe);

module.exports = router;

const express = require('express');
const groomers = require('../controllers/groomer.controller.js');

const router = express.Router();

router.get('/', groomers.findAll);

module.exports = router;

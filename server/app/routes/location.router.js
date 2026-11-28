const express = require('express');
const locations = require('../controllers/location.controller.js');

const router = express.Router();

router.get('/', locations.findAll);

module.exports = router;

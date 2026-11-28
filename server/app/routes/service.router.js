const express = require('express');
const services = require('../controllers/service.controller.js');

const router = express.Router();

router.get('/', services.findAll);
router.get('/:id', services.findOne);
router.post('/', services.create);
router.put('/:id', services.update);
router.delete('/:id', services.delete);

module.exports = router;

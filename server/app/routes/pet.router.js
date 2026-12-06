const express = require('express');
const pets = require('../controllers/pet.controller.js');
const { requireAuth } = require('../middleware/auth.js');

const router = express.Router();

router.use(requireAuth);
router.get('/', pets.findMine);
router.get('/:id', pets.findOne);
router.post('/', pets.create);
router.put('/:id', pets.update);
router.delete('/:id', pets.delete);
router.post('/:id/vaccines', pets.addVaccine);
router.delete('/:id/vaccines/:vaccineId', pets.removeVaccine);

module.exports = router;

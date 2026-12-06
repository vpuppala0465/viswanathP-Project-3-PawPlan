const Pet = require('../models/pet.model.js');

const editable = ['name', 'species', 'breed', 'size', 'age', 'weight', 'careNotes', 'photo'];

function pick(body) {
    const fields = {};
    editable.forEach((key) => {
        if (body[key] !== undefined) {
            fields[key] = body[key] === '' && ['age', 'weight'].includes(key) ? null : body[key];
        }
    });
    return fields;
}

async function findOwnPet(req, res) {
    try {
        const pet = await Pet.findOne({ _id: req.params.id, owner: req.user._id });
        if (!pet) {
            res.status(404).json({ message: 'Pet not found' });
        }
        return pet;
    } catch (err) {
        res.status(400).json({ message: err.message });
        return null;
    }
}

exports.findMine = async (req, res) => {
    try {
        const pets = await Pet.find({ owner: req.user._id }).sort({ createdAt: 1 });
        res.json(pets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.findOne = async (req, res) => {
    const pet = await findOwnPet(req, res);
    if (pet) {
        res.json(pet);
    }
};

exports.create = async (req, res) => {
    try {
        const pet = await Pet.create({ ...pick(req.body), owner: req.user._id });
        res.status(201).json(pet);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.update = async (req, res) => {
    const pet = await findOwnPet(req, res);
    if (!pet) {
        return;
    }
    try {
        pet.set(pick(req.body));
        await pet.save();
        res.json(pet);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.delete = async (req, res) => {
    const pet = await findOwnPet(req, res);
    if (!pet) {
        return;
    }
    await pet.deleteOne();
    res.json({ message: 'Pet deleted' });
};

exports.addVaccine = async (req, res) => {
    const pet = await findOwnPet(req, res);
    if (!pet) {
        return;
    }
    try {
        const { name, given, expires } = req.body;
        if (given && expires && new Date(expires) <= new Date(given)) {
            return res.status(400).json({ message: 'Expiry date must be after the date given' });
        }
        pet.vaccines.push({ name, given, expires });
        await pet.save();
        res.status(201).json(pet);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.removeVaccine = async (req, res) => {
    const pet = await findOwnPet(req, res);
    if (!pet) {
        return;
    }
    const vaccine = pet.vaccines.id(req.params.vaccineId);
    if (!vaccine) {
        return res.status(404).json({ message: 'Vaccine record not found' });
    }
    vaccine.deleteOne();
    await pet.save();
    res.json(pet);
};

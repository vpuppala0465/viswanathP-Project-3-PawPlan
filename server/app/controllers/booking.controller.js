const mongoose = require('mongoose');
const Booking = require('../models/booking.model.js');
const Service = require('../models/service.model.js');
const Location = require('../models/location.model.js');
const Pet = require('../models/pet.model.js');
const { parseDate, buildSlots } = require('../utils/schedule.js');
const mailer = require('../utils/mailer.js');

const isId = (value) => mongoose.isValidObjectId(value);

const populateBooking = (query) => query
    .populate('pet', 'name species breed photo')
    .populate('service', 'name category price durationMinutes image')
    .populate('location', 'name address city phone')
    .populate('groomer', 'name');

const withCustomer = (query) => populateBooking(query).populate('customer', 'name email');

async function loadServiceAndLocation(serviceId, locationId) {
    if (!isId(serviceId) || !isId(locationId)) {
        return {};
    }
    const [service, location] = await Promise.all([Service.findById(serviceId), Location.findById(locationId)]);
    return { service, location };
}

function petFitsService(pet, service) {
    return service.petType === 'Dog & Cat' || service.petType === pet.species;
}

exports.availability = async (req, res) => {
    try {
        const { service: serviceId, location: locationId, groomer, date } = req.query;
        const day = parseDate(date);
        if (!day) {
            return res.status(400).json({ message: 'Pick a valid date' });
        }
        if (groomer && groomer !== 'any' && !isId(groomer)) {
            return res.status(400).json({ message: 'Groomer not found' });
        }
        const { service, location } = await loadServiceAndLocation(serviceId, locationId);
        if (!service || !location) {
            return res.status(404).json({ message: 'Service or location not found' });
        }
        const result = await buildSlots({ service, location, groomerId: groomer, day });
        res.json({
            date,
            open: result.open,
            slots: result.slots.map(({ time, available }) => ({ time, available }))
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.create = async (req, res) => {
    try {
        const { service: serviceId, location: locationId, pet: petId, groomer, date, time, notes } = req.body;
        const day = parseDate(date);
        if (!day || !/^\d{2}:\d{2}$/.test(time || '')) {
            return res.status(400).json({ message: 'Pick a date and time' });
        }
        if (groomer && groomer !== 'any' && !isId(groomer)) {
            return res.status(400).json({ message: 'Groomer not found' });
        }
        const { service, location } = await loadServiceAndLocation(serviceId, locationId);
        if (!service || !location) {
            return res.status(404).json({ message: 'Service or location not found' });
        }
        const pet = isId(petId) ? await Pet.findOne({ _id: petId, owner: req.user._id }) : null;
        if (!pet) {
            return res.status(404).json({ message: 'Pet not found' });
        }
        if (!petFitsService(pet, service)) {
            return res.status(400).json({ message: `${service.name} is not available for ${pet.species.toLowerCase()}s` });
        }

        const { slots } = await buildSlots({ service, location, groomerId: groomer, day });
        const slot = slots.find((entry) => entry.time === time);
        if (!slot || !slot.available) {
            return res.status(409).json({ message: 'Sorry, that time was just taken. Please pick another slot.' });
        }

        const [h, m] = time.split(':').map(Number);
        const start = new Date(day);
        start.setHours(h, m, 0, 0);
        const end = new Date(start.getTime() + service.durationMinutes * 60000);
        const petBusy = await Booking.exists({
            pet: pet._id,
            status: { $ne: 'cancelled' },
            start: { $lt: end },
            end: { $gt: start }
        });
        if (petBusy) {
            return res.status(409).json({ message: `${pet.name} already has an appointment at that time` });
        }

        const booking = await Booking.create({
            customer: req.user._id,
            pet: pet._id,
            service: service._id,
            location: location._id,
            groomer: slot.groomer || undefined,
            start,
            end,
            price: service.price,
            notes
        });
        const saved = await withCustomer(Booking.findById(booking._id));
        mailer.sendConfirmation(saved);
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.findMine = async (req, res) => {
    try {
        const bookings = await populateBooking(Booking.find({ customer: req.user._id }).sort({ start: 1 }));
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.cancel = async (req, res) => {
    try {
        if (!isId(req.params.id)) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        if (booking.status !== 'booked') {
            return res.status(400).json({ message: 'Only upcoming bookings can be cancelled' });
        }
        if (booking.start <= new Date()) {
            return res.status(400).json({ message: 'This appointment has already started' });
        }
        booking.status = 'cancelled';
        booking.cancelledAt = new Date();
        await booking.save();
        const updated = await withCustomer(Booking.findById(booking._id));
        mailer.sendCancellation(updated);
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const mongoose = require('mongoose');
const Booking = require('../models/booking.model.js');
const Location = require('../models/location.model.js');
const Groomer = require('../models/groomer.model.js');
const { parseDate, toTime, atMinutes, overlaps, hoursFor, SLOT_MINUTES } = require('../utils/schedule.js');
const mailer = require('../utils/mailer.js');

const isId = (value) => mongoose.isValidObjectId(value);

const populateStaffBooking = (query) => query
    .populate('pet', 'name species breed size age weight careNotes photo vaccines')
    .populate('service', 'name category price durationMinutes')
    .populate('location', 'name address city phone')
    .populate('groomer', 'name')
    .populate('customer', 'name email phone');

const NEXT_STATUSES = {
    booked: ['checked-in', 'cancelled'],
    'checked-in': ['completed', 'booked'],
    completed: ['checked-in'],
    cancelled: ['booked']
};

function countOpenSlots(groomers, bookings, day, hours) {
    if (!hours) {
        return 0;
    }
    let open = 0;
    for (let minute = hours.open; minute + SLOT_MINUTES <= hours.close; minute += SLOT_MINUTES) {
        const slot = { start: atMinutes(day, minute), end: atMinutes(day, minute + SLOT_MINUTES) };
        groomers.forEach((groomer) => {
            const busy = bookings.some((booking) =>
                booking.status !== 'cancelled' &&
                String(booking.groomer?._id) === String(groomer._id) &&
                overlaps(booking, slot)
            );
            if (!busy) {
                open += 1;
            }
        });
    }
    return open;
}

exports.schedule = async (req, res) => {
    try {
        const { location: locationId, date } = req.query;
        const day = parseDate(date);
        if (!day) {
            return res.status(400).json({ message: 'Pick a valid date' });
        }
        const location = isId(locationId) ? await Location.findById(locationId) : null;
        if (!location) {
            return res.status(404).json({ message: 'Location not found' });
        }

        const hours = hoursFor(location, day);
        const dayStart = atMinutes(day, 0);
        const dayEnd = atMinutes(day, 24 * 60);
        const [groomers, bookings] = await Promise.all([
            Groomer.find({ location: location._id, active: true }).sort({ name: 1 }),
            populateStaffBooking(Booking.find({
                location: location._id,
                start: { $lt: dayEnd },
                end: { $gt: dayStart }
            }).sort({ start: 1 }))
        ]);

        const active = bookings.filter((booking) => booking.status !== 'cancelled');
        res.json({
            date,
            location: { _id: location._id, name: location.name, daycareCapacity: location.daycareCapacity },
            open: Boolean(hours),
            hours: hours ? { open: toTime(hours.open), close: toTime(hours.close) } : null,
            groomers,
            bookings,
            stats: {
                appointments: active.length,
                checkedIn: active.filter((booking) => booking.status !== 'booked').length,
                openSlots: countOpenSlots(groomers, bookings, day, hours),
                cancellations: bookings.length - active.length
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!isId(req.params.id)) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        if (!(NEXT_STATUSES[booking.status] || []).includes(status)) {
            return res.status(400).json({ message: `A ${booking.status} booking cannot be marked ${status}` });
        }
        if (booking.status === 'cancelled' && status === 'booked') {
            const clash = await Booking.findOne({
                _id: { $ne: booking._id },
                location: booking.location,
                groomer: booking.groomer || null,
                status: { $ne: 'cancelled' },
                start: { $lt: booking.end },
                end: { $gt: booking.start }
            });
            if (booking.groomer && clash) {
                return res.status(409).json({ message: 'That time has been booked by someone else' });
            }
        }
        booking.status = status;
        booking.cancelledAt = status === 'cancelled' ? new Date() : undefined;
        if (status === 'booked') {
            booking.reminderSentAt = undefined;
        }
        await booking.save();
        const updated = await populateStaffBooking(Booking.findById(booking._id));
        if (status === 'cancelled') {
            mailer.sendCancellation(updated);
        }
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

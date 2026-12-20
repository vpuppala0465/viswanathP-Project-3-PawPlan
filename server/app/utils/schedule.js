const Booking = require('../models/booking.model.js');
const Groomer = require('../models/groomer.model.js');

const SLOT_MINUTES = 30;
const MIN_LEAD_MINUTES = 60;
const MAX_DAYS_AHEAD = 60;

function parseDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!match) {
        return null;
    }
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return date.getDate() === Number(match[3]) ? date : null;
}

function toMinutes(time) {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
}

function toTime(minutes) {
    const h = String(Math.floor(minutes / 60)).padStart(2, '0');
    const m = String(minutes % 60).padStart(2, '0');
    return `${h}:${m}`;
}

function atMinutes(day, minutes) {
    const date = new Date(day);
    date.setHours(0, minutes, 0, 0);
    return date;
}

function hoursFor(location, day) {
    const hours = (location.openingHours || []).find((entry) => entry.day === day.getDay());
    if (!hours || hours.closed || !hours.open || !hours.close) {
        return null;
    }
    return { open: toMinutes(hours.open), close: toMinutes(hours.close) };
}

function isBookableDay(day, now = new Date()) {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const last = new Date(today);
    last.setDate(last.getDate() + MAX_DAYS_AHEAD);
    return day >= today && day <= last;
}

const overlaps = (a, b) => a.start < b.end && b.start < a.end;

async function buildSlots({ service, location, groomerId, day, excludeBookingId }) {
    const hours = hoursFor(location, day);
    if (!hours || !isBookableDay(day)) {
        return { open: false, slots: [] };
    }

    const dayStart = atMinutes(day, 0);
    const dayEnd = atMinutes(day, 24 * 60);
    const query = {
        location: location._id,
        status: { $ne: 'cancelled' },
        start: { $lt: dayEnd },
        end: { $gt: dayStart }
    };
    if (excludeBookingId) {
        query._id = { $ne: excludeBookingId };
    }
    const existing = await Booking.find(query).populate('service', 'category');

    const isDaycare = service.category === 'Daycare';
    let groomers = [];
    if (!isDaycare) {
        const filter = { location: location._id, active: true };
        if (groomerId && groomerId !== 'any') {
            filter._id = groomerId;
        }
        groomers = await Groomer.find(filter).sort({ name: 1 });
    }

    const earliest = new Date(Date.now() + MIN_LEAD_MINUTES * 60000);
    const slots = [];

    for (let minute = hours.open; minute + service.durationMinutes <= hours.close; minute += SLOT_MINUTES) {
        const slot = {
            start: atMinutes(day, minute),
            end: atMinutes(day, minute + service.durationMinutes)
        };
        let freeGroomer = null;
        let available = slot.start >= earliest;

        if (available && isDaycare) {
            const daycareCount = existing.filter(
                (booking) => booking.service?.category === 'Daycare' && overlaps(booking, slot)
            ).length;
            available = daycareCount < location.daycareCapacity;
        } else if (available) {
            freeGroomer = groomers.find((groomer) =>
                !existing.some((booking) => String(booking.groomer) === String(groomer._id) && overlaps(booking, slot))
            ) || null;
            available = Boolean(freeGroomer);
        }

        slots.push({ time: toTime(minute), available, groomer: freeGroomer ? freeGroomer._id : null });
    }

    return { open: true, slots };
}

module.exports = { parseDate, toMinutes, toTime, atMinutes, overlaps, buildSlots, hoursFor, isBookableDay, MAX_DAYS_AHEAD, SLOT_MINUTES };

const Booking = require('../models/booking.model.js');
const mailer = require('./mailer.js');

const CHECK_EVERY_MINUTES = 15;
const REMIND_HOURS_BEFORE = 24;

async function sendDueReminders() {
    const now = new Date();
    const cutoff = new Date(now.getTime() + REMIND_HOURS_BEFORE * 3600000);
    const due = await Booking.find({
        status: 'booked',
        reminderSentAt: null,
        start: { $gt: now, $lte: cutoff }
    })
        .populate('pet', 'name')
        .populate('service', 'name')
        .populate('location', 'name address city phone')
        .populate('groomer', 'name')
        .populate('customer', 'name email');

    for (const booking of due) {
        await mailer.sendReminder(booking);
        await Booking.updateOne({ _id: booking._id }, { reminderSentAt: new Date() });
    }
    return due.length;
}

function startReminders() {
    const run = () => sendDueReminders().catch((err) => console.log(`Reminder check failed: ${err.message}`));
    run();
    return setInterval(run, CHECK_EVERY_MINUTES * 60000);
}

module.exports = { startReminders, sendDueReminders };

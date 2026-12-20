const nodemailer = require('nodemailer');

let transporter;

function getTransporter() {
    if (!transporter) {
        transporter = process.env.SMTP_HOST
            ? nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT || 587),
                secure: Number(process.env.SMTP_PORT) === 465,
                auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
            })
            : nodemailer.createTransport({ jsonTransport: true });
    }
    return transporter;
}

const formatWhen = (date) => new Date(date).toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
});

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

function details(booking) {
    const rows = [
        ['Pet', booking.pet?.name],
        ['Service', booking.service?.name],
        ['When', formatWhen(booking.start)],
        ['Where', booking.location ? `${booking.location.name}, ${booking.location.address}, ${booking.location.city}` : ''],
        ['Groomer', booking.groomer?.name],
        ['Price', `$${booking.price}`]
    ].filter(([, value]) => value);
    return {
        text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
        html: `<table cellpadding="4">${rows.map(([label, value]) =>
            `<tr><td><strong>${label}</strong></td><td>${escapeHtml(value)}</td></tr>`).join('')}</table>`
    };
}

function layout(heading, intro, booking, outro) {
    const { text, html } = details(booking);
    const phone = booking.location?.phone ? ` or call us at ${booking.location.phone}` : '';
    const closing = `${outro}${phone}.`;
    return {
        text: `${heading}\n\n${intro}\n\n${text}\n\n${closing}\n\nHappy Tails Pet Spa`,
        html: `<div style="font-family:Arial,sans-serif;color:#343a40">
<h2 style="color:#17a2b8">${escapeHtml(heading)}</h2>
<p>${escapeHtml(intro)}</p>
${html}
<p>${escapeHtml(closing)}</p>
<p>Happy Tails Pet Spa</p>
</div>`
    };
}

async function send(to, subject, content) {
    if (!to) {
        return null;
    }
    try {
        const info = await getTransporter().sendMail({
            from: process.env.MAIL_FROM || 'Happy Tails Pet Spa <no-reply@happytailsspa.com>',
            to,
            subject,
            ...content
        });
        console.log(`Email ${process.env.SMTP_HOST ? 'sent' : 'logged (no SMTP_HOST)'} to ${to}: ${subject}`);
        return info;
    } catch (err) {
        console.log(`Email to ${to} failed: ${err.message}`);
        return null;
    }
}

const firstName = (booking) => booking.customer?.name?.split(' ')[0] || 'there';

exports.sendConfirmation = (booking) => send(
    booking.customer?.email,
    `Booking confirmed: ${booking.pet?.name}'s ${booking.service?.name}`,
    layout(
        `You're booked, ${firstName(booking)}!`,
        'Thanks for booking with Happy Tails Pet Spa. Here are your appointment details.',
        booking,
        'Need to change plans? Cancel from My Bookings in PawPlan'
    )
);

exports.sendCancellation = (booking) => send(
    booking.customer?.email,
    `Booking cancelled: ${booking.pet?.name}'s ${booking.service?.name}`,
    layout(
        'Your appointment was cancelled',
        `Hi ${firstName(booking)}, this appointment has been cancelled. We hope to see you again soon.`,
        booking,
        'Book a new time any day in PawPlan'
    )
);

exports.sendReminder = (booking) => send(
    booking.customer?.email,
    `Reminder: ${booking.pet?.name}'s ${booking.service?.name} is coming up`,
    layout(
        'See you soon!',
        `Hi ${firstName(booking)}, this is a friendly reminder about your upcoming appointment.`,
        booking,
        'If you can no longer make it, please cancel in PawPlan'
    )
);

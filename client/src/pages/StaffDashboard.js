import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button, ButtonGroup, Spinner, Alert, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faCalendarCheck, faClipboardCheck, faClock, faBan } from '@fortawesome/free-solid-svg-icons';
import StaffNav from '../components/StaffNav';
import BookingDetails, { STATUS_VARIANTS } from '../components/BookingDetails';
import { toDateKey, fromDateKey, formatLongDate, formatTime } from '../components/dates';
import * as api from '../api';

const SLOT_MINUTES = 30;

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const minutesOf = (value) => {
  const date = new Date(value);
  return date.getHours() * 60 + date.getMinutes();
};

const timeOf = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function StatCard({ icon, label, value, variant }) {
  return (
    <Col xs={6} md={3} className="mb-3">
      <Card className="stat-card shadow-sm h-100">
        <Card.Body className="d-flex align-items-center">
          <FontAwesomeIcon icon={icon} size="2x" className={`text-${variant} mr-3`} />
          <div>
            <div className="h4 mb-0">{value}</div>
            <small className="text-muted">{label}</small>
          </div>
        </Card.Body>
      </Card>
    </Col>
  );
}

function ScheduleGrid({ schedule, selectedId, onSelect }) {
  const { hours, groomers, bookings } = schedule;
  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  const rows = [];
  for (let minute = open; minute < close; minute += SLOT_MINUTES) {
    rows.push(minute);
  }
  const grooming = bookings.filter((b) => b.groomer && b.status !== 'cancelled');

  if (groomers.length === 0) {
    return <p className="text-muted">No groomers work at this location.</p>;
  }

  return (
    <div className="schedule-scroll">
      <div
        className="schedule-grid"
        style={{
          gridTemplateColumns: `4.5rem repeat(${groomers.length}, minmax(9rem, 1fr))`,
          gridTemplateRows: `auto repeat(${rows.length}, 2.25rem)`
        }}
      >
        <div className="schedule-head" style={{ gridColumn: 1, gridRow: 1 }} />
        {groomers.map((groomer, index) => (
          <div key={groomer._id} className="schedule-head" style={{ gridColumn: index + 2, gridRow: 1 }}>
            {groomer.name}
            {groomer.specialty && <small className="d-block text-muted font-weight-normal">{groomer.specialty}</small>}
          </div>
        ))}
        {rows.map((minute, rowIndex) => (
          <div key={minute} className="schedule-time" style={{ gridColumn: 1, gridRow: rowIndex + 2 }}>
            {minute % 60 === 0 ? formatTime(timeOf(minute)) : ''}
          </div>
        ))}
        {rows.map((minute, rowIndex) =>
          groomers.map((groomer, index) => (
            <div
              key={`${groomer._id}-${minute}`}
              className={`schedule-cell${minute % 60 === 0 ? ' hour' : ''}`}
              style={{ gridColumn: index + 2, gridRow: rowIndex + 2 }}
            />
          ))
        )}
        {grooming.map((booking) => {
          const column = groomers.findIndex((g) => g._id === booking.groomer._id);
          if (column === -1) {
            return null;
          }
          const startRow = Math.max(0, Math.floor((minutesOf(booking.start) - open) / SLOT_MINUTES));
          const span = Math.max(1, Math.ceil((minutesOf(booking.end) - minutesOf(booking.start)) / SLOT_MINUTES));
          return (
            <button
              type="button"
              key={booking._id}
              className={`schedule-booking status-${booking.status}${selectedId === booking._id ? ' selected' : ''}`}
              style={{ gridColumn: column + 2, gridRow: `${startRow + 2} / span ${span}` }}
              onClick={() => onSelect(booking._id)}
            >
              <span><strong>{booking.pet?.name}</strong> · {booking.service?.name}</span>
              <small className="d-block">
                {formatTime(timeOf(minutesOf(booking.start)))} · {booking.customer?.name}
              </small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BookingList({ title, bookings, selectedId, onSelect, empty }) {
  return (
    <Card className="shadow-sm mb-4">
      <Card.Header><strong>{title}</strong></Card.Header>
      {bookings.length === 0 ? (
        <Card.Body className="text-muted small">{empty}</Card.Body>
      ) : (
        <div className="list-group list-group-flush">
          {bookings.map((booking) => (
            <button
              type="button"
              key={booking._id}
              className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center${selectedId === booking._id ? ' active' : ''}`}
              onClick={() => onSelect(booking._id)}
            >
              <span>
                <strong>{booking.pet?.name}</strong> · {booking.service?.name}
                <small className="d-block">
                  {formatTime(timeOf(minutesOf(booking.start)))}–{formatTime(timeOf(minutesOf(booking.end)))} · {booking.customer?.name}
                </small>
              </span>
              <Badge variant={STATUS_VARIANTS[booking.status]} className="text-capitalize">{booking.status}</Badge>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

function StaffDashboard() {
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState('');
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const [schedule, setSchedule] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getLocations()
      .then((list) => {
        setLocations(list);
        if (list.length) {
          setLocationId(list[0]._id);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        setError(api.errorMessage(err));
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!locationId) {
      return;
    }
    let active = true;
    setLoading(true);
    setSelectedId(null);
    api
      .getSchedule(locationId, date)
      .then((data) => active && setSchedule(data))
      .catch((err) => active && setError(api.errorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [locationId, date]);

  const shiftDay = (amount) => {
    const next = fromDateKey(date);
    next.setDate(next.getDate() + amount);
    setDate(toDateKey(next));
  };

  const refresh = () => api.getSchedule(locationId, date).then(setSchedule);

  const handleStatus = (booking, status) => {
    if (status === 'cancelled' && !window.confirm(`Cancel ${booking.pet?.name}'s ${booking.service?.name}? The owner will be emailed.`)) {
      return;
    }
    setBusy(true);
    api
      .updateBookingStatus(booking._id, status)
      .then(refresh)
      .catch((err) => setError(api.errorMessage(err)))
      .finally(() => setBusy(false));
  };

  const bookings = schedule?.bookings || [];
  const selected = bookings.find((b) => b._id === selectedId);
  const daycare = bookings.filter((b) => !b.groomer && b.status !== 'cancelled');
  const cancelled = bookings.filter((b) => b.status === 'cancelled');
  const isToday = date === toDateKey(new Date());

  return (
    <Container fluid="lg" className="py-4">
      <StaffNav />
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
        <div>
          <h1 className="mb-0">Daily schedule</h1>
          <div className="text-muted">{formatLongDate(fromDateKey(date))}</div>
        </div>
        <div className="d-flex flex-wrap align-items-center mt-3 mt-md-0">
          <Form.Control
            as="select"
            aria-label="Location"
            className="w-auto mr-2 mb-2 mb-md-0"
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
          >
            {locations.map((location) => (
              <option key={location._id} value={location._id}>{location.name}</option>
            ))}
          </Form.Control>
          <ButtonGroup className="mr-2 mb-2 mb-md-0">
            <Button variant="outline-dark" aria-label="Previous day" onClick={() => shiftDay(-1)}>
              <FontAwesomeIcon icon={faChevronLeft} />
            </Button>
            <Button variant="outline-dark" disabled={isToday} onClick={() => setDate(toDateKey(new Date()))}>Today</Button>
            <Button variant="outline-dark" aria-label="Next day" onClick={() => shiftDay(1)}>
              <FontAwesomeIcon icon={faChevronRight} />
            </Button>
          </ButtonGroup>
          <Form.Control
            type="date"
            aria-label="Date"
            className="w-auto mb-2 mb-md-0"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
        </div>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

      {loading && <div className="text-center py-5"><Spinner animation="border" /></div>}

      {!loading && schedule && (
        <>
          <Row>
            <StatCard icon={faCalendarCheck} label="Appointments" value={schedule.stats.appointments} variant="info" />
            <StatCard icon={faClipboardCheck} label="Checked in" value={schedule.stats.checkedIn} variant="primary" />
            <StatCard icon={faClock} label="Open groomer slots" value={schedule.stats.openSlots} variant="success" />
            <StatCard icon={faBan} label="Cancellations" value={schedule.stats.cancellations} variant="secondary" />
          </Row>

          {!schedule.open ? (
            <Alert variant="secondary">{schedule.location.name} is closed on this day.</Alert>
          ) : (
            <Row>
              <Col lg={selected ? 8 : 12}>
                <Card className="shadow-sm mb-4">
                  <Card.Header className="d-flex justify-content-between">
                    <strong>Grooming</strong>
                    <small className="text-muted">
                      Open {formatTime(schedule.hours.open)}–{formatTime(schedule.hours.close)}
                    </small>
                  </Card.Header>
                  <Card.Body className="p-2">
                    <ScheduleGrid schedule={schedule} selectedId={selectedId} onSelect={setSelectedId} />
                  </Card.Body>
                </Card>
                <Row>
                  <Col md={6}>
                    <BookingList
                      title={`Daycare (${daycare.length} of ${schedule.location.daycareCapacity} spots)`}
                      bookings={daycare}
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                      empty="No daycare dogs booked."
                    />
                  </Col>
                  <Col md={6}>
                    <BookingList
                      title="Cancelled"
                      bookings={cancelled}
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                      empty="No cancellations."
                    />
                  </Col>
                </Row>
              </Col>
              {selected && (
                <Col lg={4}>
                  <div className="booking-details-wrap">
                    <BookingDetails booking={selected} busy={busy} onStatus={handleStatus} onClose={() => setSelectedId(null)} />
                  </div>
                </Col>
              )}
            </Row>
          )}
        </>
      )}
    </Container>
  );
}

export default StaffDashboard;

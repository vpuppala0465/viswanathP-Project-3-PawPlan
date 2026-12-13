import { Spinner, Alert } from 'react-bootstrap';
import { formatTime } from './dates';

function TimeSlots({ availability, loading, error, value, onChange }) {
  if (loading) {
    return <div className="text-center py-4"><Spinner animation="border" size="sm" /> Checking open times…</div>;
  }
  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }
  if (!availability) {
    return <p className="text-muted">Pick a day to see open times.</p>;
  }
  if (!availability.open) {
    return <Alert variant="secondary">We are closed on this day. Please pick another date.</Alert>;
  }
  const openCount = availability.slots.filter((slot) => slot.available).length;
  if (openCount === 0) {
    return <Alert variant="warning">This day is fully booked. Please pick another date.</Alert>;
  }
  return (
    <>
      <p className="text-muted small mb-2">{openCount} open time{openCount === 1 ? '' : 's'}. Crossed-out times are already booked.</p>
      <div className="time-slots">
        {availability.slots.map((slot) => (
          <button
            type="button"
            key={slot.time}
            className={`time-slot${slot.time === value ? ' selected' : ''}`}
            disabled={!slot.available}
            aria-pressed={slot.time === value}
            onClick={() => onChange(slot.time)}
          >
            {formatTime(slot.time)}
          </button>
        ))}
      </div>
    </>
  );
}

export default TimeSlots;

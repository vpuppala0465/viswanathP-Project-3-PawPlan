import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { toDateKey, startOfToday, lastBookableDay, isClosedDay } from './dates';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function BookingCalendar({ location, value, onChange }) {
  const today = startOfToday();
  const last = lastBookableDay();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonth = new Date(last.getFullYear(), last.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array(month.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))
  ];

  const shiftMonth = (amount) => setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));

  return (
    <div className="booking-calendar bg-white border rounded p-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <Button variant="link" className="text-dark" aria-label="Previous month" disabled={month <= firstMonth} onClick={() => shiftMonth(-1)}>
          <FontAwesomeIcon icon={faChevronLeft} />
        </Button>
        <strong>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <Button variant="link" className="text-dark" aria-label="Next month" disabled={month >= lastMonth} onClick={() => shiftMonth(1)}>
          <FontAwesomeIcon icon={faChevronRight} />
        </Button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-weekday">{day}</div>
        ))}
        {cells.map((date, index) => {
          if (!date) {
            return <div key={`blank-${index}`} />;
          }
          const key = toDateKey(date);
          const closed = isClosedDay(location, date);
          const disabled = date < today || date > last || closed;
          const selected = key === value;
          return (
            <button
              type="button"
              key={key}
              className={`calendar-day${selected ? ' selected' : ''}${closed ? ' closed' : ''}`}
              disabled={disabled}
              aria-pressed={selected}
              title={closed ? 'Closed' : undefined}
              onClick={() => onChange(key)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
      <small className="text-muted d-block mt-2">Grayed-out days are closed or outside the next {Math.round((last - today) / 86400000)} days.</small>
    </div>
  );
}

export default BookingCalendar;

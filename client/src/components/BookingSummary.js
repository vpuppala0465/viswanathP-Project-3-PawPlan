import { Card, ListGroup } from 'react-bootstrap';
import { formatDuration } from './ServiceCard';
import { formatTime, formatLongDate, fromDateKey } from './dates';

function BookingSummary({ service, pet, location, groomerName, date, time }) {
  const rows = [
    ['Service', service ? `${service.name} (${formatDuration(service.durationMinutes)})` : null],
    ['Pet', pet?.name],
    ['Location', location?.name],
    ['Groomer', service?.category === 'Daycare' ? 'Daycare team' : groomerName],
    ['Date', date ? formatLongDate(fromDateKey(date)) : null],
    ['Time', time ? formatTime(time) : null]
  ];

  return (
    <Card className="booking-summary shadow-sm">
      <Card.Header className="bg-dark text-white font-weight-bold">Booking summary</Card.Header>
      <ListGroup variant="flush">
        {rows.map(([label, value]) => (
          <ListGroup.Item key={label} className="d-flex justify-content-between">
            <span className="text-muted">{label}</span>
            <span className="text-right ml-3">{value || <span className="text-muted">—</span>}</span>
          </ListGroup.Item>
        ))}
        <ListGroup.Item className="d-flex justify-content-between h5 mb-0">
          <span>Total</span>
          <span>{service ? `$${service.price}` : '—'}</span>
        </ListGroup.Item>
      </ListGroup>
      <Card.Footer className="small text-muted">Pay at the spa after your visit. Free cancellation any time before your appointment.</Card.Footer>
    </Card>
  );
}

export default BookingSummary;

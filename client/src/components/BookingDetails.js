import { Card, Button, Badge, Table } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaw, faPhone, faEnvelope, faTimes } from '@fortawesome/free-solid-svg-icons';
import { formatDateTime } from './dates';

export const STATUS_VARIANTS = {
  booked: 'info',
  'checked-in': 'primary',
  completed: 'success',
  cancelled: 'secondary'
};

const ACTIONS = {
  booked: [
    { status: 'checked-in', label: 'Check in', variant: 'info' },
    { status: 'cancelled', label: 'Cancel booking', variant: 'outline-danger' }
  ],
  'checked-in': [
    { status: 'completed', label: 'Mark completed', variant: 'success' },
    { status: 'booked', label: 'Undo check-in', variant: 'outline-secondary' }
  ],
  completed: [{ status: 'checked-in', label: 'Reopen', variant: 'outline-secondary' }],
  cancelled: [{ status: 'booked', label: 'Restore booking', variant: 'outline-info' }]
};

function BookingDetails({ booking, busy, onStatus, onClose }) {
  const { pet, customer } = booking;
  const today = new Date();

  return (
    <Card className="booking-details shadow-sm">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <strong>{pet?.name || 'Pet'}</strong>
        <Button variant="link" className="text-dark p-0" aria-label="Close details" onClick={onClose}>
          <FontAwesomeIcon icon={faTimes} />
        </Button>
      </Card.Header>
      {pet?.photo ? (
        <img src={pet.photo} alt={pet.name} className="booking-details-photo" />
      ) : (
        <div className="booking-details-photo pet-photo-placeholder">
          <FontAwesomeIcon icon={faPaw} size="3x" />
        </div>
      )}
      <Card.Body>
        <div className="mb-2">
          <Badge variant={STATUS_VARIANTS[booking.status]} className="text-capitalize">{booking.status}</Badge>
        </div>
        <div className="font-weight-bold">{booking.service?.name}</div>
        <div className="small text-muted mb-3">
          {formatDateTime(booking.start)}
          {booking.groomer && <> · {booking.groomer.name}</>} · ${booking.price}
        </div>

        <h2 className="h6 text-uppercase text-muted">Pet</h2>
        <p className="small mb-2">
          {[pet?.species, pet?.breed, pet?.size, pet?.age != null && `${pet.age} yrs`, pet?.weight && `${pet.weight} lb`]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {pet?.careNotes && <p className="small care-notes p-2 mb-2">{pet.careNotes}</p>}
        {booking.notes && <p className="small mb-2"><strong>Booking notes:</strong> {booking.notes}</p>}

        {pet?.vaccines?.length > 0 && (
          <Table size="sm" className="small mb-3">
            <tbody>
              {pet.vaccines.map((vaccine) => {
                const expired = new Date(vaccine.expires) < today;
                return (
                  <tr key={vaccine._id}>
                    <td>{vaccine.name}</td>
                    <td className={expired ? 'text-danger font-weight-bold' : 'text-muted'}>
                      {expired ? 'Expired ' : 'Until '}
                      {new Date(vaccine.expires).toLocaleDateString('en-US', { timeZone: 'UTC' })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}

        <h2 className="h6 text-uppercase text-muted">Owner</h2>
        <div className="small mb-3">
          <div className="font-weight-bold">{customer?.name}</div>
          {customer?.phone && (
            <div><FontAwesomeIcon icon={faPhone} className="mr-1" /><a href={`tel:${customer.phone}`}>{customer.phone}</a></div>
          )}
          {customer?.email && (
            <div className="text-break"><FontAwesomeIcon icon={faEnvelope} className="mr-1" /><a href={`mailto:${customer.email}`}>{customer.email}</a></div>
          )}
        </div>

        <div className="d-flex flex-wrap">
          {ACTIONS[booking.status].map((action) => (
            <Button
              key={action.status}
              size="sm"
              variant={action.variant}
              className="mr-2 mb-2"
              disabled={busy}
              onClick={() => onStatus(booking, action.status)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}

export default BookingDetails;

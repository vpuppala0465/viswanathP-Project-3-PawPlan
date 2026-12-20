import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Breadcrumb, Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarPlus, faCalendarAlt, faMapMarkerAlt, faUser } from '@fortawesome/free-solid-svg-icons';
import AccountSidebar from '../components/AccountSidebar';
import { formatDateTime } from '../components/dates';
import * as api from '../api';

const STATUS_VARIANTS = {
  booked: 'info',
  'checked-in': 'primary',
  completed: 'success',
  cancelled: 'secondary'
};

function BookingCard({ booking, onCancel }) {
  const upcoming = booking.status === 'booked' && new Date(booking.start) > new Date();
  return (
    <Card className="booking-card shadow-sm mb-3">
      <Card.Body className="d-flex flex-column flex-md-row justify-content-between">
        <div>
          <div className="mb-1">
            <Badge variant={STATUS_VARIANTS[booking.status]} className="text-capitalize mr-2">{booking.status}</Badge>
            <strong>{booking.service?.name || 'Service removed'}</strong> for <strong>{booking.pet?.name || 'a pet'}</strong>
          </div>
          <div className="text-muted small">
            <FontAwesomeIcon icon={faCalendarAlt} className="mr-1" />
            {formatDateTime(booking.start)}
            <span className="mx-2">·</span>
            <FontAwesomeIcon icon={faMapMarkerAlt} className="mr-1" />
            {booking.location?.name}
            {booking.groomer && (
              <>
                <span className="mx-2">·</span>
                <FontAwesomeIcon icon={faUser} className="mr-1" />
                {booking.groomer.name}
              </>
            )}
          </div>
          {booking.notes && <div className="small mt-1">Notes: {booking.notes}</div>}
        </div>
        <div className="text-md-right mt-3 mt-md-0">
          <div className="h5 mb-2">${booking.price}</div>
          {upcoming && (
            <Button size="sm" variant="outline-danger" onClick={() => onCancel(booking)}>Cancel</Button>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}

function MyBookings() {
  const routerLocation = useLocation();
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(() => routerLocation.state?.booked || null);

  useEffect(() => {
    api
      .getMyBookings()
      .then(setBookings)
      .catch((err) => setError(api.errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const upcoming = bookings.filter((b) => b.status === 'booked' && new Date(b.start) > now);
  const past = bookings
    .filter((b) => !upcoming.includes(b))
    .sort((a, b) => new Date(b.start) - new Date(a.start));
  const shown = tab === 'upcoming' ? upcoming : past;

  const handleCancel = (booking) => {
    if (!window.confirm(`Cancel ${booking.pet?.name}'s ${booking.service?.name} on ${formatDateTime(booking.start)}?`)) {
      return;
    }
    api
      .cancelBooking(booking._id)
      .then((updated) => {
        setBookings((list) => list.map((b) => (b._id === updated._id ? updated : b)));
        setNotice(null);
      })
      .catch((err) => setError(api.errorMessage(err)));
  };

  return (
    <Container className="py-4">
      <Breadcrumb listProps={{ className: 'bg-transparent px-0' }}>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Home</Breadcrumb.Item>
        <Breadcrumb.Item active>My bookings</Breadcrumb.Item>
      </Breadcrumb>
      <Row>
        <Col lg={3}>
          <AccountSidebar />
        </Col>
        <Col lg={9}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h1 className="mb-0">My bookings</h1>
            <Button as={Link} to="/book" variant="info">
              <FontAwesomeIcon icon={faCalendarPlus} className="mr-1" /> Book a visit
            </Button>
          </div>

          {notice && (
            <Alert variant="success" dismissible onClose={() => setNotice(null)}>
              You're booked! {notice.pet?.name}'s {notice.service?.name} is on {formatDateTime(notice.start)} at {notice.location?.name}. A confirmation email is on its way.
            </Alert>
          )}
          {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

          <Nav variant="tabs" activeKey={tab} onSelect={setTab} className="mb-3">
            <Nav.Item><Nav.Link eventKey="upcoming">Upcoming ({upcoming.length})</Nav.Link></Nav.Item>
            <Nav.Item><Nav.Link eventKey="past">Past & cancelled ({past.length})</Nav.Link></Nav.Item>
          </Nav>

          {loading && <div className="text-center py-5"><Spinner animation="border" /></div>}

          {!loading && shown.length === 0 && (
            <div className="empty-pets text-center p-5">
              <FontAwesomeIcon icon={faCalendarAlt} size="3x" className="text-info mb-3" />
              <h2 className="h4">{tab === 'upcoming' ? 'No upcoming visits' : 'No past visits yet'}</h2>
              {tab === 'upcoming' && (
                <>
                  <p className="text-muted">Book grooming or daycare in a few clicks.</p>
                  <Button as={Link} to="/book" variant="info">Book an appointment</Button>
                </>
              )}
            </div>
          )}

          {shown.map((booking) => (
            <BookingCard key={booking._id} booking={booking} onCancel={handleCancel} />
          ))}
        </Col>
      </Row>
    </Container>
  );
}

export default MyBookings;

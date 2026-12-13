import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Breadcrumb, ProgressBar } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import BookingCalendar from '../components/BookingCalendar';
import TimeSlots from '../components/TimeSlots';
import BookingSummary from '../components/BookingSummary';
import { formatDuration } from '../components/ServiceCard';
import * as api from '../api';

const STEPS = ['Service', 'Pet & groomer', 'Date & time', 'Confirm'];

const fitsService = (pet, service) =>
  !service || service.petType === 'Dog & Cat' || service.petType === pet.species;

function Book() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const [lists, setLists] = useState({ services: [], pets: [], locations: [] });
  const [groomers, setGroomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    service: searchParams.get('service') || '',
    pet: '',
    location: '',
    groomer: 'any',
    date: '',
    time: '',
    notes: ''
  });
  const [slots, setSlots] = useState({ data: null, loading: false, error: null });
  const [refresh, setRefresh] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.getServices(), api.getPets(), api.getLocations()])
      .then(([services, pets, locations]) => {
        setLists({ services, pets, locations });
        setForm((current) => ({
          ...current,
          service: services.some((s) => s._id === current.service) ? current.service : '',
          pet: pets.length === 1 ? pets[0]._id : '',
          location: locations[0]?._id || ''
        }));
        if (services.some((s) => s._id === searchParams.get('service'))) {
          setStep(1);
        }
      })
      .catch((err) => setError(api.errorMessage(err)))
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    if (!form.location) {
      return;
    }
    api.getGroomers(form.location).then(setGroomers).catch(() => setGroomers([]));
  }, [form.location]);

  useEffect(() => {
    if (!form.service || !form.location || !form.date) {
      setSlots({ data: null, loading: false, error: null });
      return;
    }
    let active = true;
    setSlots({ data: null, loading: true, error: null });
    api
      .getAvailability({ service: form.service, location: form.location, groomer: form.groomer, date: form.date })
      .then((data) => active && setSlots({ data, loading: false, error: null }))
      .catch((err) => active && setSlots({ data: null, loading: false, error: api.errorMessage(err) }));
    return () => {
      active = false;
    };
  }, [form.service, form.location, form.groomer, form.date, refresh]);

  const service = lists.services.find((s) => s._id === form.service);
  const pet = lists.pets.find((p) => p._id === form.pet);
  const location = lists.locations.find((l) => l._id === form.location);
  const groomer = groomers.find((g) => g._id === form.groomer);
  const isDaycare = service?.category === 'Daycare';

  const update = (changes) => {
    setError(null);
    setForm((current) => {
      const next = { ...current, ...changes };
      if ('location' in changes && changes.location !== current.location) {
        next.groomer = 'any';
        next.date = '';
      }
      if (['service', 'location', 'groomer', 'date'].some((key) => key in changes)) {
        next.time = '';
      }
      if ('service' in changes) {
        const chosen = lists.services.find((s) => s._id === changes.service);
        const currentPet = lists.pets.find((p) => p._id === current.pet);
        if (chosen && currentPet && !fitsService(currentPet, chosen)) {
          next.pet = '';
        }
      }
      return next;
    });
  };

  const canContinue = [
    Boolean(service),
    Boolean(pet && location),
    Boolean(form.date && form.time),
    true
  ][step];

  const handleConfirm = () => {
    setSubmitting(true);
    setError(null);
    api
      .createBooking({
        service: form.service,
        pet: form.pet,
        location: form.location,
        groomer: isDaycare ? undefined : form.groomer,
        date: form.date,
        time: form.time,
        notes: form.notes
      })
      .then((booking) => navigate('/bookings', { state: { booked: booking } }))
      .catch((err) => {
        setError(api.errorMessage(err));
        setSubmitting(false);
        if (err.response?.status === 409) {
          setForm((current) => ({ ...current, time: '' }));
          setRefresh((n) => n + 1);
          setStep(2);
        }
      });
  };

  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" /></div>;
  }

  return (
    <Container className="py-4">
      <Breadcrumb listProps={{ className: 'bg-transparent px-0' }}>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Home</Breadcrumb.Item>
        <Breadcrumb.Item active>Book an appointment</Breadcrumb.Item>
      </Breadcrumb>
      <h1 className="mb-3">Book an appointment</h1>

      <div className="booking-steps mb-4">
        <ProgressBar variant="info" now={((step + 1) / STEPS.length) * 100} className="mb-2" />
        <ol className="d-flex justify-content-between list-unstyled mb-0">
          {STEPS.map((label, index) => (
            <li key={label} className={index === step ? 'font-weight-bold text-dark' : index < step ? 'text-info' : 'text-muted'}>
              {index < step && <FontAwesomeIcon icon={faCheckCircle} className="mr-1" />}
              {index + 1}.<span className={index === step ? ' ml-1' : ' ml-1 d-none d-md-inline'}>{label}</span>
            </li>
          ))}
        </ol>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

      <Row>
        <Col lg={8} className="mb-4">
          {step === 0 && (
            <>
              <h2 className="h4 mb-3">Choose a service</h2>
              <Row>
                {lists.services.map((s) => (
                  <Col md={6} className="mb-3" key={s._id}>
                    <Card
                      as="button"
                      type="button"
                      className={`service-option w-100 text-left h-100${s._id === form.service ? ' selected' : ''}`}
                      onClick={() => update({ service: s._id })}
                      aria-pressed={s._id === form.service}
                    >
                      <Card.Body>
                        <div className="d-flex justify-content-between">
                          <strong>{s.name}</strong>
                          <span className="font-weight-bold">${s.price}</span>
                        </div>
                        <small className="text-muted d-block mb-1">
                          {s.category} · {s.petType} · <FontAwesomeIcon icon={faClock} /> {formatDuration(s.durationMinutes)}
                        </small>
                        <small>{s.description}</small>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="h4 mb-3">Who is coming in?</h2>
              {lists.pets.length === 0 ? (
                <Alert variant="info">
                  You have not added a pet yet. <Link to="/pets">Add your pet</Link> first, then come back to book.
                </Alert>
              ) : (
                <Form.Group>
                  <Form.Label>Pet</Form.Label>
                  <div>
                    {lists.pets.map((p) => {
                      const fits = fitsService(p, service);
                      return (
                        <Button
                          key={p._id}
                          variant={p._id === form.pet ? 'dark' : 'outline-dark'}
                          className="mr-2 mb-2"
                          disabled={!fits}
                          title={fits ? undefined : `${service.name} is for ${service.petType.toLowerCase()}s only`}
                          onClick={() => update({ pet: p._id })}
                        >
                          {p.name} <small>({p.species})</small>
                        </Button>
                      );
                    })}
                  </div>
                  {lists.pets.some((p) => !fitsService(p, service)) && (
                    <Form.Text muted>{service.name} is for {service.petType.toLowerCase()}s only.</Form.Text>
                  )}
                </Form.Group>
              )}
              <Form.Group controlId="book-location">
                <Form.Label>Location</Form.Label>
                <Form.Control as="select" value={form.location} onChange={(e) => update({ location: e.target.value })}>
                  {lists.locations.map((l) => (
                    <option key={l._id} value={l._id}>{l.name} ({l.hours})</option>
                  ))}
                </Form.Control>
              </Form.Group>
              {isDaycare ? (
                <Alert variant="light" className="border">Daycare pets are looked after by our whole daycare team, so there is no groomer to pick.</Alert>
              ) : (
                <Form.Group>
                  <Form.Label>Groomer</Form.Label>
                  <div>
                    <Button
                      variant={form.groomer === 'any' ? 'info' : 'outline-info'}
                      className="mr-2 mb-2"
                      onClick={() => update({ groomer: 'any' })}
                    >
                      Any groomer
                    </Button>
                    {groomers.map((g) => (
                      <Button
                        key={g._id}
                        variant={form.groomer === g._id ? 'info' : 'outline-info'}
                        className="mr-2 mb-2 text-left"
                        onClick={() => update({ groomer: g._id })}
                      >
                        {g.name}
                        {g.specialty && <small className="d-block">{g.specialty}</small>}
                      </Button>
                    ))}
                  </div>
                  <Form.Text muted>"Any groomer" shows the most open times.</Form.Text>
                </Form.Group>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="h4 mb-3">Pick a date and time</h2>
              <Row>
                <Col md={7} className="mb-3">
                  <BookingCalendar location={location} value={form.date} onChange={(date) => update({ date })} />
                </Col>
                <Col md={5}>
                  <TimeSlots
                    availability={slots.data}
                    loading={slots.loading}
                    error={slots.error}
                    value={form.time}
                    onChange={(time) => update({ time })}
                  />
                </Col>
              </Row>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="h4 mb-3">Check and confirm</h2>
              <p>
                Please check the summary. {pet?.name} will be expected at {location?.name}, {location?.address}.
                {pet && !pet.vaccines?.length && ' Bring proof of rabies and other core vaccines if you have not added them to the pet profile.'}
              </p>
              <Form.Group controlId="book-notes">
                <Form.Label>Notes for the spa (optional)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  maxLength={500}
                  value={form.notes}
                  placeholder="Anything we should know for this visit"
                  onChange={(e) => update({ notes: e.target.value })}
                />
              </Form.Group>
            </>
          )}

          <div className="d-flex justify-content-between mt-3">
            <Button variant="outline-secondary" disabled={step === 0 || submitting} onClick={() => setStep(step - 1)}>
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button variant="info" disabled={!canContinue} onClick={() => setStep(step + 1)}>
                Next
              </Button>
            ) : (
              <Button variant="info" disabled={submitting} onClick={handleConfirm}>
                {submitting ? 'Booking…' : 'Confirm booking'}
              </Button>
            )}
          </div>
        </Col>
        <Col lg={4}>
          <BookingSummary
            service={service}
            pet={pet}
            location={location}
            groomerName={form.groomer === 'any' ? 'Any groomer' : groomer?.name}
            date={form.date}
            time={form.time}
          />
        </Col>
      </Row>
    </Container>
  );
}

export default Book;

import { Container, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import ServiceCard from '../components/ServiceCard';
import LocationCard from '../components/LocationCard';
import useApi from '../components/useApi';
import { getServices, getLocations } from '../api';

const steps = [
  { title: 'Pick a service', text: 'Choose grooming or daycare for your dog or cat.' },
  { title: 'Choose a time', text: 'See only open time slots at the location you like.' },
  { title: 'Drop off and relax', text: 'We send a reminder the day before your visit.' }
];

function Home() {
  const services = useApi(getServices);
  const locations = useApi(getLocations);

  return (
    <>
      <section className="hero text-center">
        <Container>
          <h1 className="display-4">Pampered pets, zero phone tag</h1>
          <p className="lead mb-4">Book grooming and daycare at Happy Tails Pet Spa online, any time of day.</p>
          <Button as={Link} to="/book" variant="info" size="lg" className="mr-2 mb-2">Book an appointment</Button>
          <Button as={Link} to="/services" variant="outline-light" size="lg" className="mb-2">View services</Button>
        </Container>
      </section>

      <Container className="py-5">
        <h2 className="text-center mb-4">Popular services</h2>
        {services.loading && <div className="text-center"><Spinner animation="border" /></div>}
        {services.error && <Alert variant="danger">{services.error}</Alert>}
        <Row>
          {services.data.slice(0, 3).map((service) => (
            <Col md={4} className="mb-4" key={service._id}>
              <ServiceCard service={service} />
            </Col>
          ))}
        </Row>
        {!services.loading && !services.error && (
          <div className="text-center">
            <Button as={Link} to="/services" variant="outline-info">See all services</Button>
          </div>
        )}
      </Container>

      <section className="bg-white py-5">
        <Container>
          <h2 className="text-center mb-4">How it works</h2>
          <Row>
            {steps.map((step, index) => (
              <Col md={4} className="text-center mb-3" key={step.title}>
                <div className="step-number">{index + 1}</div>
                <h5>{step.title}</h5>
                <p className="text-muted">{step.text}</p>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        <h2 className="text-center mb-4">Our locations</h2>
        {locations.error && <Alert variant="danger">{locations.error}</Alert>}
        <Row>
          {locations.data.map((location) => (
            <Col md={6} className="mb-4" key={location._id}>
              <LocationCard location={location} />
            </Col>
          ))}
        </Row>
      </Container>
    </>
  );
}

export default Home;

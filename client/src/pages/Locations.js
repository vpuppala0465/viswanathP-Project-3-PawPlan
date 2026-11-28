import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import LocationCard from '../components/LocationCard';
import useApi from '../components/useApi';
import { getLocations } from '../api';

function Locations() {
  const { data, loading, error } = useApi(getLocations);

  return (
    <Container className="py-5">
      <h1 className="mb-4">Locations</h1>
      {loading && <div className="text-center"><Spinner animation="border" /></div>}
      {error && <Alert variant="danger">{error}</Alert>}
      <Row>
        {data.map((location) => (
          <Col md={6} className="mb-4" key={location._id}>
            <LocationCard location={location} />
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export default Locations;

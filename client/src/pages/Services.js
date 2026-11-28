import { useState, useCallback } from 'react';
import { Container, Row, Col, ButtonGroup, Button, Spinner, Alert } from 'react-bootstrap';
import ServiceCard from '../components/ServiceCard';
import useApi from '../components/useApi';
import { getServices } from '../api';

const filters = ['All', 'Grooming', 'Daycare'];

function Services() {
  const [category, setCategory] = useState('All');
  const loadServices = useCallback(
    () => getServices(category === 'All' ? undefined : category),
    [category]
  );
  const { data, loading, error } = useApi(loadServices);

  return (
    <Container className="py-5">
      <h1 className="mb-2">Services and prices</h1>
      <p className="text-muted mb-4">Grooming and daycare packages for dogs and cats.</p>
      <ButtonGroup className="mb-4">
        {filters.map((filter) => (
          <Button
            key={filter}
            variant={filter === category ? 'info' : 'outline-info'}
            onClick={() => setCategory(filter)}
          >
            {filter}
          </Button>
        ))}
      </ButtonGroup>
      {loading && <div className="text-center"><Spinner animation="border" /></div>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!loading && !error && (
        <Row>
          {data.map((service) => (
            <Col sm={6} lg={4} className="mb-4" key={service._id}>
              <ServiceCard service={service} />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default Services;

import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock } from '@fortawesome/free-solid-svg-icons';

export function formatDuration(minutes) {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = minutes / 60;
  return `${hours} hr${hours === 1 ? '' : 's'}`;
}

function ServiceCard({ service }) {
  return (
    <Card className="service-card h-100 shadow-sm">
      <Card.Img variant="top" src={service.image} alt={service.name} />
      <Card.Body className="d-flex flex-column">
        <div className="mb-2">
          <Badge variant="info" className="mr-1">{service.category}</Badge>
          <Badge variant="secondary">{service.petType}</Badge>
        </div>
        <Card.Title>{service.name}</Card.Title>
        <Card.Text className="flex-grow-1">{service.description}</Card.Text>
        <div className="d-flex justify-content-between align-items-center">
          <span className="h5 mb-0">${service.price}</span>
          <small className="text-muted">
            <FontAwesomeIcon icon={faClock} className="mr-1" />
            {formatDuration(service.durationMinutes)}
          </small>
        </div>
        <Button as={Link} to={`/book?service=${service._id}`} variant="info" block className="mt-3">Book</Button>
      </Card.Body>
    </Card>
  );
}

export default ServiceCard;

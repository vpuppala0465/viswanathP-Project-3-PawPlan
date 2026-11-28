import { Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faPhone, faClock } from '@fortawesome/free-solid-svg-icons';

function LocationCard({ location }) {
  const mapQuery = encodeURIComponent(`${location.address}, ${location.city}`);
  return (
    <Card className="h-100 shadow-sm">
      <iframe
        title={location.name}
        src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
        width="100%"
        height="200"
        style={{ border: 0 }}
        loading="lazy"
      />
      <Card.Body>
        <Card.Title>{location.name}</Card.Title>
        <p className="mb-1"><FontAwesomeIcon icon={faMapMarkerAlt} className="mr-2 text-info" />{location.address}, {location.city}</p>
        <p className="mb-1"><FontAwesomeIcon icon={faPhone} className="mr-2 text-info" />{location.phone}</p>
        <p className="mb-0"><FontAwesomeIcon icon={faClock} className="mr-2 text-info" />{location.hours}</p>
      </Card.Body>
    </Card>
  );
}

export default LocationCard;

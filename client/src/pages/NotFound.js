import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <Container className="py-5 text-center">
      <h1>Page not found</h1>
      <p className="text-muted">We couldn't find that page.</p>
      <Button as={Link} to="/" variant="info">Back to home</Button>
    </Container>
  );
}

export default NotFound;

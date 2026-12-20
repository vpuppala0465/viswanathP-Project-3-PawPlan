import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { errorMessage } from '../api';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    login(email, password)
      .then((user) => navigate(location.state?.from || (user.role === 'staff' ? '/staff' : '/pets'), { replace: true }))
      .catch((err) => {
        setError(errorMessage(err));
        setSubmitting(false);
      });
  };

  return (
    <Container className="py-5 auth-container">
      <Card className="shadow-sm">
        <Card.Body className="p-4">
          <h1 className="h3 mb-4 text-center">Log in</h1>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group controlId="loginEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </Form.Group>
            <Form.Group controlId="loginPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            </Form.Group>
            <Button type="submit" variant="info" block disabled={submitting}>
              {submitting ? 'Logging in…' : 'Log in'}
            </Button>
          </Form>
          <p className="text-center text-muted mt-3 mb-0">
            New to PawPlan? <Link to="/signup" state={location.state}>Create an account</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Login;

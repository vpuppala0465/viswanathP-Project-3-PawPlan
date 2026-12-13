import { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { errorMessage } from '../api';

const emptyForm = { name: '', email: '', phone: '', password: '', confirm: '' };

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    setError(null);
    const { confirm, ...details } = form;
    signup(details)
      .then(() => navigate(location.state?.from || '/pets', { replace: true }))
      .catch((err) => {
        setError(errorMessage(err));
        setSubmitting(false);
      });
  };

  return (
    <Container className="py-5 auth-container">
      <Card className="shadow-sm">
        <Card.Body className="p-4">
          <h1 className="h3 mb-1 text-center">Create your account</h1>
          <p className="text-muted text-center mb-4">Save your pets and book visits online.</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group controlId="signupName">
              <Form.Label>Full name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
            </Form.Group>
            <Form.Group controlId="signupEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
            </Form.Group>
            <Form.Group controlId="signupPhone">
              <Form.Label>Phone <span className="text-muted">(optional)</span></Form.Label>
              <Form.Control type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" />
            </Form.Group>
            <Form.Group controlId="signupPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} autoComplete="new-password" />
              <Form.Text className="text-muted">At least 6 characters.</Form.Text>
            </Form.Group>
            <Form.Group controlId="signupConfirm">
              <Form.Label>Confirm password</Form.Label>
              <Form.Control type="password" name="confirm" value={form.confirm} onChange={handleChange} required autoComplete="new-password" />
            </Form.Group>
            <Button type="submit" variant="info" block disabled={submitting}>
              {submitting ? 'Creating account…' : 'Sign up'}
            </Button>
          </Form>
          <p className="text-center text-muted mt-3 mb-0">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Signup;

import { useEffect, useState } from 'react';
import { Modal, Form, Button, Alert, Col } from 'react-bootstrap';
import { errorMessage } from '../api';

const EMPTY = {
  name: '',
  category: 'Grooming',
  petType: 'Dog',
  description: '',
  price: '',
  durationMinutes: '',
  image: ''
};

function ServiceFormModal({ show, service, onHide, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(service ? { ...EMPTY, ...service } : EMPTY);
      setError(null);
    }
  }, [show, service]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    const { name, category, petType, description, price, durationMinutes, image } = form;
    onSave({ name, category, petType, description, image, price: Number(price), durationMinutes: Number(durationMinutes) })
      .then(onHide)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setSaving(false));
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{service ? `Edit ${service.name}` : 'Add a service'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Group controlId="serviceName">
            <Form.Label>Name</Form.Label>
            <Form.Control name="name" value={form.name} onChange={handleChange} required />
          </Form.Group>
          <Form.Row>
            <Form.Group as={Col} controlId="serviceCategory">
              <Form.Label>Category</Form.Label>
              <Form.Control as="select" name="category" value={form.category} onChange={handleChange}>
                <option>Grooming</option>
                <option>Daycare</option>
              </Form.Control>
            </Form.Group>
            <Form.Group as={Col} controlId="servicePetType">
              <Form.Label>For</Form.Label>
              <Form.Control as="select" name="petType" value={form.petType} onChange={handleChange}>
                <option>Dog</option>
                <option>Cat</option>
                <option>Dog & Cat</option>
              </Form.Control>
            </Form.Group>
          </Form.Row>
          <Form.Row>
            <Form.Group as={Col} controlId="servicePrice">
              <Form.Label>Price ($)</Form.Label>
              <Form.Control type="number" min="0" step="1" name="price" value={form.price} onChange={handleChange} required />
            </Form.Group>
            <Form.Group as={Col} controlId="serviceDuration">
              <Form.Label>Length (minutes)</Form.Label>
              <Form.Control type="number" min="15" step="15" name="durationMinutes" value={form.durationMinutes} onChange={handleChange} required />
            </Form.Group>
          </Form.Row>
          <Form.Group controlId="serviceDescription">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" rows={3} name="description" value={form.description} onChange={handleChange} required />
          </Form.Group>
          <Form.Group controlId="serviceImage" className="mb-0">
            <Form.Label>Image URL</Form.Label>
            <Form.Control type="url" name="image" value={form.image || ''} onChange={handleChange} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" variant="info" disabled={saving}>{saving ? 'Saving…' : 'Save service'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ServiceFormModal;

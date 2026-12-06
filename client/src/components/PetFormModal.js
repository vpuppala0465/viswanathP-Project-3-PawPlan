import { useEffect, useState } from 'react';
import { Modal, Form, Button, Alert, Col } from 'react-bootstrap';

const blankPet = { name: '', species: 'Dog', breed: '', size: 'Medium', age: '', weight: '', careNotes: '', photo: '' };

function toForm(pet) {
  if (!pet) {
    return blankPet;
  }
  return Object.keys(blankPet).reduce((form, key) => {
    form[key] = pet[key] ?? '';
    return form;
  }, {});
}

function PetFormModal({ show, pet, onHide, onSave }) {
  const [form, setForm] = useState(blankPet);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(toForm(pet));
      setError(null);
      setSaving(false);
    }
  }, [show, pet]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    onSave(form).catch((message) => {
      setError(message);
      setSaving(false);
    });
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{pet ? `Edit ${pet.name}` : 'Add a pet'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Row>
            <Form.Group as={Col} sm={7} controlId="petName">
              <Form.Label>Name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={handleChange} required />
            </Form.Group>
            <Form.Group as={Col} sm={5} controlId="petSpecies">
              <Form.Label>Species</Form.Label>
              <Form.Control as="select" name="species" value={form.species} onChange={handleChange}>
                <option>Dog</option>
                <option>Cat</option>
              </Form.Control>
            </Form.Group>
          </Form.Row>
          <Form.Row>
            <Form.Group as={Col} sm={7} controlId="petBreed">
              <Form.Label>Breed</Form.Label>
              <Form.Control name="breed" value={form.breed} onChange={handleChange} />
            </Form.Group>
            <Form.Group as={Col} sm={5} controlId="petSize">
              <Form.Label>Size</Form.Label>
              <Form.Control as="select" name="size" value={form.size} onChange={handleChange}>
                <option>Small</option>
                <option>Medium</option>
                <option>Large</option>
              </Form.Control>
            </Form.Group>
          </Form.Row>
          <Form.Row>
            <Form.Group as={Col} controlId="petAge">
              <Form.Label>Age (years)</Form.Label>
              <Form.Control type="number" min="0" max="40" name="age" value={form.age} onChange={handleChange} />
            </Form.Group>
            <Form.Group as={Col} controlId="petWeight">
              <Form.Label>Weight (lb)</Form.Label>
              <Form.Control type="number" min="0" step="0.1" name="weight" value={form.weight} onChange={handleChange} />
            </Form.Group>
          </Form.Row>
          <Form.Group controlId="petPhoto">
            <Form.Label>Photo URL <span className="text-muted">(optional)</span></Form.Label>
            <Form.Control type="url" name="photo" value={form.photo} onChange={handleChange} placeholder="https://" />
          </Form.Group>
          <Form.Group controlId="petNotes" className="mb-0">
            <Form.Label>Care notes for groomer</Form.Label>
            <Form.Control as="textarea" rows={3} name="careNotes" value={form.careNotes} onChange={handleChange} placeholder="Allergies, behaviour, favourite treats…" />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" variant="info" disabled={saving}>{saving ? 'Saving…' : 'Save pet'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default PetFormModal;

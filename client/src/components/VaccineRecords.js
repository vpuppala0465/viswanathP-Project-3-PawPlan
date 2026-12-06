import { useState } from 'react';
import { Table, Badge, Button, Form, Col, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

const DAY = 24 * 60 * 60 * 1000;

export function vaccineStatus(expires) {
  const daysLeft = (new Date(expires) - Date.now()) / DAY;
  if (daysLeft < 0) {
    return { label: 'Expired', variant: 'danger' };
  }
  if (daysLeft <= 30) {
    return { label: 'Due soon', variant: 'warning' };
  }
  return { label: 'Valid', variant: 'success' };
}

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });

const blankVaccine = { name: '', given: '', expires: '' };

function VaccineRecords({ vaccines, onAdd, onRemove }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(blankVaccine);
  const [error, setError] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    onAdd(form)
      .then(() => {
        setForm(blankVaccine);
        setAdding(false);
      })
      .catch(setError);
  };

  return (
    <>
      <h3 className="h4 mb-3">Vaccine records</h3>
      {vaccines.length === 0 ? (
        <p className="text-muted">No vaccine records yet.</p>
      ) : (
        <Table size="sm" bordered responsive className="bg-white">
          <thead className="thead-light">
            <tr>
              <th>Vaccine</th>
              <th>Given</th>
              <th>Expires</th>
              <th>Status</th>
              <th aria-label="Actions"></th>
            </tr>
          </thead>
          <tbody>
            {vaccines.map((vaccine) => {
              const status = vaccineStatus(vaccine.expires);
              return (
                <tr key={vaccine._id}>
                  <td>{vaccine.name}</td>
                  <td>{formatDate(vaccine.given)}</td>
                  <td>{formatDate(vaccine.expires)}</td>
                  <td><Badge variant={status.variant}>{status.label}</Badge></td>
                  <td className="text-center">
                    <Button variant="link" size="sm" className="text-danger p-0" onClick={() => onRemove(vaccine._id)} aria-label={`Remove ${vaccine.name}`}>
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
      {adding ? (
        <Form onSubmit={handleSubmit} className="border rounded bg-white p-3">
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Row>
            <Form.Group as={Col} md={4} controlId="vaccineName">
              <Form.Label>Vaccine</Form.Label>
              <Form.Control name="name" value={form.name} onChange={handleChange} list="vaccine-names" required />
              <datalist id="vaccine-names">
                <option value="Rabies" />
                <option value="DHPP" />
                <option value="Bordetella" />
                <option value="FVRCP" />
              </datalist>
            </Form.Group>
            <Form.Group as={Col} md={4} controlId="vaccineGiven">
              <Form.Label>Given</Form.Label>
              <Form.Control type="date" name="given" value={form.given} onChange={handleChange} required />
            </Form.Group>
            <Form.Group as={Col} md={4} controlId="vaccineExpires">
              <Form.Label>Expires</Form.Label>
              <Form.Control type="date" name="expires" value={form.expires} onChange={handleChange} required />
            </Form.Group>
          </Form.Row>
          <Button type="submit" variant="info" size="sm" className="mr-2">Save record</Button>
          <Button variant="outline-secondary" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
        </Form>
      ) : (
        <Button variant="outline-info" size="sm" onClick={() => setAdding(true)}>Add record</Button>
      )}
    </>
  );
}

export default VaccineRecords;

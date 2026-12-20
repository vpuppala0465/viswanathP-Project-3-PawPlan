import { useCallback, useEffect, useState } from 'react';
import { Container, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import StaffNav from '../components/StaffNav';
import ServiceFormModal from '../components/ServiceFormModal';
import * as api from '../api';

function StaffServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(
    () =>
      api
        .getServices()
        .then(setServices)
        .catch((err) => setError(api.errorMessage(err)))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const openForm = (service) => {
    setEditing(service);
    setShowForm(true);
  };

  const handleSave = (details) =>
    (editing ? api.updateService(editing._id, details) : api.createService(details)).then(load);

  const handleDelete = (service) => {
    if (!window.confirm(`Delete ${service.name}? Customers will no longer be able to book it.`)) {
      return;
    }
    api
      .deleteService(service._id)
      .then(load)
      .catch((err) => setError(api.errorMessage(err)));
  };

  return (
    <Container fluid="lg" className="py-4">
      <StaffNav />
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">Services</h1>
        <Button variant="info" onClick={() => openForm(null)}>
          <FontAwesomeIcon icon={faPlus} className="mr-1" /> Add service
        </Button>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {loading && <div className="text-center py-5"><Spinner animation="border" /></div>}

      {!loading && (
        <Table responsive hover className="bg-white shadow-sm">
          <thead className="thead-light">
            <tr>
              <th>Service</th>
              <th>Category</th>
              <th>For</th>
              <th className="text-right">Price</th>
              <th className="text-right">Length</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service._id}>
                <td>
                  <strong>{service.name}</strong>
                  <small className="d-block text-muted">{service.description}</small>
                </td>
                <td><Badge variant={service.category === 'Daycare' ? 'warning' : 'info'}>{service.category}</Badge></td>
                <td>{service.petType}</td>
                <td className="text-right">${service.price}</td>
                <td className="text-right text-nowrap">{service.durationMinutes} min</td>
                <td className="text-right text-nowrap">
                  <Button size="sm" variant="outline-secondary" className="mr-1" aria-label={`Edit ${service.name}`} onClick={() => openForm(service)}>
                    <FontAwesomeIcon icon={faPen} />
                  </Button>
                  <Button size="sm" variant="outline-danger" aria-label={`Delete ${service.name}`} onClick={() => handleDelete(service)}>
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <ServiceFormModal show={showForm} service={editing} onHide={() => setShowForm(false)} onSave={handleSave} />
    </Container>
  );
}

export default StaffServices;

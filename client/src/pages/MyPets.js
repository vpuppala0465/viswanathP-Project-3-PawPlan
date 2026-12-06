import { useEffect, useState } from 'react';
import { Container, Row, Col, Button, ButtonGroup, Spinner, Alert, Breadcrumb } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faDog, faCat } from '@fortawesome/free-solid-svg-icons';
import AccountSidebar from '../components/AccountSidebar';
import PetFormModal from '../components/PetFormModal';
import VaccineRecords from '../components/VaccineRecords';
import * as api from '../api';

function MyPets() {
  const [pets, setPets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState({ show: false, pet: null });

  useEffect(() => {
    api
      .getPets()
      .then((result) => {
        setPets(result);
        setSelectedId(result[0]?._id ?? null);
      })
      .catch((err) => setError(api.errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const selected = pets.find((pet) => pet._id === selectedId);

  const replacePet = (updated) => setPets((list) => list.map((pet) => (pet._id === updated._id ? updated : pet)));

  const fail = (err) => Promise.reject(api.errorMessage(err));

  const handleSave = (form) => {
    if (modal.pet) {
      return api.updatePet(modal.pet._id, form).then((updated) => {
        replacePet(updated);
        setModal({ show: false, pet: null });
      }, fail);
    }
    return api.createPet(form).then((created) => {
      setPets((list) => [...list, created]);
      setSelectedId(created._id);
      setModal({ show: false, pet: null });
    }, fail);
  };

  const handleDelete = () => {
    if (!window.confirm(`Remove ${selected.name} from your account? This also deletes their vaccine records.`)) {
      return;
    }
    api
      .deletePet(selected._id)
      .then(() => {
        const remaining = pets.filter((pet) => pet._id !== selected._id);
        setPets(remaining);
        setSelectedId(remaining[0]?._id ?? null);
      })
      .catch((err) => setError(api.errorMessage(err)));
  };

  const handleAddVaccine = (vaccine) => api.addVaccine(selected._id, vaccine).then(replacePet, fail);

  const handleRemoveVaccine = (vaccineId) =>
    api
      .removeVaccine(selected._id, vaccineId)
      .then(replacePet)
      .catch((err) => setError(api.errorMessage(err)));

  const details = selected && [
    ['Species', selected.species],
    ['Breed', selected.breed || '—'],
    ['Size', selected.size],
    ['Age', selected.age != null ? `${selected.age} year${selected.age === 1 ? '' : 's'}` : '—'],
    ['Weight', selected.weight != null ? `${selected.weight} lb` : '—']
  ];

  return (
    <Container className="py-4">
      <Breadcrumb listProps={{ className: 'bg-transparent px-0' }}>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Home</Breadcrumb.Item>
        <Breadcrumb.Item active>My pets</Breadcrumb.Item>
      </Breadcrumb>
      <Row>
        <Col lg={3}>
          <AccountSidebar />
        </Col>
        <Col lg={9}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h1 className="mb-0">My pets</h1>
            <Button variant="info" onClick={() => setModal({ show: true, pet: null })}>
              <FontAwesomeIcon icon={faPlus} className="mr-1" /> Add a pet
            </Button>
          </div>

          {loading && <div className="text-center py-5"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

          {!loading && pets.length === 0 && (
            <div className="empty-pets text-center p-5">
              <FontAwesomeIcon icon={faDog} size="3x" className="text-info mb-3" />
              <h2 className="h4">No pets yet</h2>
              <p className="text-muted">Add your dog or cat so our groomers know who is coming in.</p>
              <Button variant="info" onClick={() => setModal({ show: true, pet: null })}>Add your first pet</Button>
            </div>
          )}

          {pets.length > 0 && (
            <ButtonGroup className="mb-4 flex-wrap">
              {pets.map((pet) => (
                <Button
                  key={pet._id}
                  variant={pet._id === selectedId ? 'dark' : 'outline-dark'}
                  onClick={() => setSelectedId(pet._id)}
                >
                  {pet.name}
                </Button>
              ))}
            </ButtonGroup>
          )}

          {selected && (
            <>
              <Row className="mb-4">
                <Col md={5} className="mb-3">
                  {selected.photo ? (
                    <img src={selected.photo} alt={selected.name} className="pet-photo rounded shadow-sm" />
                  ) : (
                    <div className="pet-photo pet-photo-placeholder rounded">
                      <FontAwesomeIcon icon={selected.species === 'Cat' ? faCat : faDog} size="4x" />
                    </div>
                  )}
                </Col>
                <Col md={7}>
                  <h2>{selected.name}</h2>
                  <dl className="row pet-details mb-3">
                    {details.map(([label, value]) => (
                      <div className="col-12 d-flex" key={label}>
                        <dt className="text-muted font-weight-normal">{label}</dt>
                        <dd className="font-weight-bold mb-1">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <h3 className="h5">Care notes for groomer</h3>
                  <div className="care-notes border rounded bg-white p-3 mb-3">
                    {selected.careNotes || <span className="text-muted">No care notes yet.</span>}
                  </div>
                  <Button variant="outline-info" className="mr-2" onClick={() => setModal({ show: true, pet: selected })}>Edit profile</Button>
                  <Button variant="outline-danger" onClick={handleDelete}>Delete</Button>
                </Col>
              </Row>
              <VaccineRecords vaccines={selected.vaccines} onAdd={handleAddVaccine} onRemove={handleRemoveVaccine} />
            </>
          )}
        </Col>
      </Row>
      <PetFormModal
        show={modal.show}
        pet={modal.pet}
        onHide={() => setModal({ show: false, pet: null })}
        onSave={handleSave}
      />
    </Container>
  );
}

export default MyPets;

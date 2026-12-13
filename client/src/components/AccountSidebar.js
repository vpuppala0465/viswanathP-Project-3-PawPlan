import { ListGroup } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserCircle } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from './AuthContext';

function AccountSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="account-sidebar shadow-sm mb-4">
      <div className="p-3 text-center">
        <FontAwesomeIcon icon={faUserCircle} size="3x" className="text-secondary mb-2" />
        <div className="font-weight-bold">{user.name}</div>
        <small className="text-muted">{user.email}</small>
      </div>
      <ListGroup variant="flush">
        <ListGroup.Item action as={NavLink} to="/pets">My pets</ListGroup.Item>
        <ListGroup.Item action as={NavLink} to="/bookings">My bookings</ListGroup.Item>
        <ListGroup.Item action onClick={handleLogout}>Log out</ListGroup.Item>
      </ListGroup>
    </div>
  );
}

export default AccountSidebar;

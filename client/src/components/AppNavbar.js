import { Navbar, Nav, NavDropdown, Container, Button } from 'react-bootstrap';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaw, faUserCircle } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from './AuthContext';

function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="md" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <FontAwesomeIcon icon={faPaw} className="mr-2 text-info" />
          PawPlan
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="ml-auto align-items-md-center">
            <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
            <Nav.Link as={NavLink} to="/services">Services</Nav.Link>
            <Nav.Link as={NavLink} to="/locations">Locations</Nav.Link>
            {user?.role === 'staff' && <Nav.Link as={NavLink} to="/staff">Dashboard</Nav.Link>}
            {user && <Nav.Link as={NavLink} to="/pets">My Pets</Nav.Link>}
            {user && <Nav.Link as={NavLink} to="/bookings">My Bookings</Nav.Link>}
            <Button as={Link} to="/book" variant="info" size="sm" className="mx-md-2 my-2 my-md-0">Book now</Button>
            {user ? (
              <NavDropdown
                alignRight
                id="account-menu"
                title={<><FontAwesomeIcon icon={faUserCircle} className="mr-1" />{user.name.split(' ')[0]}</>}
              >
                {user.role === 'staff' && (
                  <>
                    <NavDropdown.Item as={Link} to="/staff">Staff dashboard</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/staff/services">Manage services</NavDropdown.Item>
                    <NavDropdown.Divider />
                  </>
                )}
                <NavDropdown.Item as={Link} to="/pets">My pets</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/bookings">My bookings</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>Log out</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Log in</Nav.Link>
                <Button as={Link} to="/signup" variant="outline-light" size="sm">Sign up</Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;

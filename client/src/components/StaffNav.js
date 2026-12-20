import { Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

function StaffNav() {
  return (
    <Nav variant="pills" className="staff-nav mb-4">
      <Nav.Item><Nav.Link as={NavLink} to="/staff" end>Dashboard</Nav.Link></Nav.Item>
      <Nav.Item><Nav.Link as={NavLink} to="/staff/services">Services</Nav.Link></Nav.Item>
    </Nav>
  );
}

export default StaffNav;

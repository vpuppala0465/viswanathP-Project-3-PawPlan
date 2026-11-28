import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPhone, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { faFacebook, faInstagram, faYelp } from '@fortawesome/free-brands-svg-icons';

function Footer() {
  return (
    <footer className="site-footer py-4 mt-5">
      <Container>
        <Row>
          <Col md={4} className="mb-3">
            <h5 className="text-white">Happy Tails Pet Spa</h5>
            <p className="mb-1"><FontAwesomeIcon icon={faPhone} className="mr-2" />(949) 555-0142</p>
            <p className="mb-0"><FontAwesomeIcon icon={faEnvelope} className="mr-2" />hello@happytailsspa.com</p>
          </Col>
          <Col md={4} className="mb-3">
            <h5 className="text-white">Hours</h5>
            <p className="mb-1">Mon-Sat 7am-7pm</p>
            <p className="mb-0">Sun 9am-5pm (Irvine only)</p>
          </Col>
          <Col md={4} className="mb-3">
            <h5 className="text-white">Follow us</h5>
            <a href="https://facebook.com" aria-label="Facebook" className="mr-3"><FontAwesomeIcon icon={faFacebook} size="lg" /></a>
            <a href="https://instagram.com" aria-label="Instagram" className="mr-3"><FontAwesomeIcon icon={faInstagram} size="lg" /></a>
            <a href="https://yelp.com" aria-label="Yelp"><FontAwesomeIcon icon={faYelp} size="lg" /></a>
            <p className="mt-3 mb-0"><Link to="/locations">Find a location</Link></p>
          </Col>
        </Row>
        <p className="small text-center mb-0 mt-3">&copy; {new Date().getFullYear()} Happy Tails Pet Spa. All rights reserved.</p>
      </Container>
    </footer>
  );
}

export default Footer;

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVideoSlash } from "@fortawesome/free-solid-svg-icons";
import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import { NavLink } from "react-router-dom";
import "./Header.css";

const Header = () => {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="app-header">
      <Container fluid>
        <Navbar.Brand
          as={NavLink}
          to="/"
          className="header-brand"
          aria-label="Gold, go to home page"
        >
          <FontAwesomeIcon icon={faVideoSlash} aria-hidden="true" /> Gold
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbarScroll" />
        <Navbar.Collapse id="navbarScroll">
          <Nav
            className="header-nav me-auto my-2 my-lg-0"
            navbarScroll
          >
            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/watchList">
              Watch List
            </Nav.Link>
          </Nav>
          <Button type="button" variant="outline-info" className="me-2">
            Login
          </Button>
          <Button type="button" variant="outline-info">
            Register
          </Button>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;

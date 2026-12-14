import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightFromBracket,
  faCircleUser,
  faVideoSlash,
} from "@fortawesome/free-solid-svg-icons";
import Container from "react-bootstrap/Container";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Spinner from "react-bootstrap/Spinner";
import { NavLink, useLocation } from "react-router-dom";
import "./index.css";

const AUTH_PATH = /^\/(login|register)\/?$/i;

const Header = ({ user = null, onLogout }) => {
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Send people back to where they were after signing in.
  const returnState = AUTH_PATH.test(location.pathname)
    ? location.state
    : { from: `${location.pathname}${location.search}${location.hash}` };

  const handleLogout = async () => {
    if (busy || typeof onLogout !== "function") return;
    setBusy(true);
    setError("");
    try {
      await onLogout();
    } catch {
      setError("Couldn't sign you out. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Navbar variant="dark" expand="md" className="app-header" collapseOnSelect>
      <Container fluid className="app-header-inner">
        <Navbar.Brand
          as={NavLink}
          to="/"
          className="header-brand"
          aria-label="Gold, go to home page"
        >
          <FontAwesomeIcon icon={faVideoSlash} aria-hidden="true" />
          <span>Gold</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navigation" aria-label="Toggle navigation" />
        <Navbar.Collapse id="main-navigation">
          <Nav as="nav" aria-label="Main" className="header-nav me-auto">
            <Nav.Link as={NavLink} to="/" end eventKey="home">
              Home
            </Nav.Link>
          </Nav>

          <div className="header-account">
            {user ? (
              <>
                <span className="header-user" title={user.email || undefined}>
                  <FontAwesomeIcon icon={faCircleUser} aria-hidden="true" />
                  <span className="visually-hidden">Signed in as </span>
                  <span className="header-user-email">{user.email || "your account"}</span>
                </span>
                <button
                  type="button"
                  className="header-btn header-btn-ghost"
                  onClick={handleLogout}
                  disabled={busy}
                  aria-busy={busy}
                >
                  {busy ? (
                    <Spinner animation="border" size="sm" aria-hidden="true" />
                  ) : (
                    <FontAwesomeIcon icon={faArrowRightFromBracket} aria-hidden="true" />
                  )}
                  {busy ? "Signing out…" : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Nav.Link
                  as={NavLink}
                  to="/login"
                  state={returnState}
                  eventKey="login"
                  className="header-btn header-btn-ghost"
                >
                  Sign in
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/register"
                  state={returnState}
                  eventKey="register"
                  className="header-btn header-btn-gold"
                >
                  Create account
                </Nav.Link>
              </>
            )}
          </div>
          {error && (
            <p className="header-error" role="alert">
              {error}
            </p>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;

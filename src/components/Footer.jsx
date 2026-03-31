import React from "react";
import { Link } from "react-router-dom";
import { FaInstagram, FaYoutube, FaFacebookF } from "react-icons/fa";
import "../styles/footer.scss";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h2>TripMate</h2>
          <p>
            여행을 더 쉽게, 더 감각적으로.
            <br />
            당신의 다음 여행을 TripMate와 함께 계획해보세요.
          </p>
        </div>

        <div className="footer-nav">
          <div className="footer-col">
            <h4>Menu</h4>
            <Link to="/">Home</Link>
            <Link to="/explore">Explore</Link>
            <Link to="/community">Community</Link>
            <Link to="/mytrip">My Trip</Link>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <Link to="/faq">FAQ</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms</Link>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
            <Link to="/profile">Profile</Link>
          </div>
        </div>

        <div className="footer-social">
          <h4>Follow</h4>
          <div className="social-icons">
            <a href="/" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href="/" aria-label="Youtube">
              <FaYoutube />
            </a>
            <a href="/" aria-label="Facebook">
              <FaFacebookF />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} TripMate. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
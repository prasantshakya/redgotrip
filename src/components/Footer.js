import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>About RedGoTrip</h3>
          <p>Founded in 2019, RedGoTrip Pvt. Ltd. is a trusted travel company in India, dedicated to curating unforgettable journeys with expert guidance and top-notch service.</p>
        </div>
        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/packages">Packages</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/terms">Terms & Conditions</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h3>Contact Info</h3>
          <p>📞 +91 9580903041</p>
          <p>📞 +91 7895300727</p>
          <p>📧 info@redgotrip.com</p>
          <p>📍 India</p>
        </div>
        <div className="footer-section">
          <h3>Follow Us</h3>
          <div className="social-links">
            <a href="https://facebook.com/redgotrip" target="_blank" rel="noopener noreferrer">f</a>
            <a href="https://instagram.com/redgotrip" target="_blank" rel="noopener noreferrer">📷</a>
            <a href="https://twitter.com/redgotrip" target="_blank" rel="noopener noreferrer">🐦</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2024 RedGoTrip Pvt. Ltd. All rights reserved. | Incorporated on October 11, 2022</p>
      </div>
    </footer>
  );
};

export default Footer;
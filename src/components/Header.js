import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/images/logo.png';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  // const [headerHeight, setHeaderHeight] = useState(0); // ❌ Remove this line
  const location = useLocation();

  useEffect(() => {
    // Calculate header height
    const header = document.querySelector('.header');
    if (header) {
      // setHeaderHeight(header.offsetHeight); // ❌ Remove this
      // Set CSS variable for padding
      document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    }

    // Update on resize
    const handleResize = () => {
      if (header) {
        // setHeaderHeight(header.offsetHeight); // ❌ Remove this
        document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []); // ✅ Empty dependency array is fine

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    if (!isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    document.body.style.overflow = 'unset';
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="navbar">
        {/* Logo on Left */}
        <div className="logo-container">
          <Link to="/" className="logo" onClick={closeMenu}>
            <img src={logo} alt="RedGoTrip" />
          </Link>
        </div>

       

        {/* Mobile Menu Button on Right */}
        <button 
          className={`menu-toggle ${isMenuOpen ? 'active' : ''}`} 
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>

        {/* Mobile Navigation Menu */}
        <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={closeMenu}>
            <i className="fas fa-home"></i>
            <span>Home</span>
          </Link>
          <Link to="/packages" className="nav-link" onClick={closeMenu}>
            <i className="fas fa-box"></i>
            <span>Holidays</span>
          </Link>
          <Link to="/destinations" className="nav-link" onClick={closeMenu}>
            <i className="fas fa-map-marked-alt"></i>
            <span>Destinations</span>
          </Link>

            <Link to="/camping" className='nav-link' onClick={closeMenu}>
            <i className="fas fa-campground"></i>
            <span>Camping</span>
          </Link>
          <Link to="/about" className="nav-link" onClick={closeMenu}>
            <i className="fas fa-info-circle"></i>
            <span>About Us</span>
          </Link>
          <Link to="/contact" className="nav-link" onClick={closeMenu}>
            <i className="fas fa-envelope"></i>
            <span>Contact</span>
          </Link>
          <Link to="/booking/track" className="nav-link" onClick={closeMenu}>
            <i className="fas fa-search"></i>
            <span>Track Booking</span>
          </Link>
          <Link to="/booking/1" className="nav-link book-now-mobile" onClick={closeMenu}>
            <i className="fas fa-calendar-check"></i>
            <span>Book Now</span>
          </Link>

  
          {/* Mobile Footer Links */}
          <div className="mobile-footer">
            <div className="mobile-social">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-twitter"></i>
              </a>
            </div>
            <div className="mobile-contact">
              <a href="tel:+919580903041">
                <i className="fas fa-phone-alt"></i> +91 9580903041
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && <div className="menu-overlay" onClick={closeMenu}></div>}
    </header>
  );
};

export default Header;
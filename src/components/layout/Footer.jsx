// src/components/layout/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Linkedin, Instagram, Youtube, MapPin, Phone, Mail, Zap } from 'lucide-react';
import { COMPANY_INFO, COURSES } from '../../config';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          {/* Col 1: About */}
          <div className="footer-col footer-brand">
            <div className="footer-logo">
              <div className="logo-icon"><Zap size={16} /></div>
              <span className="logo-text">TechU</span>
            </div>
            <p className="footer-tagline">{COMPANY_INFO.tagline}</p>
            <p className="footer-about">{COMPANY_INFO.mission}</p>
            <div className="footer-socials">
              <a href={COMPANY_INFO.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="social-link" id="footer-facebook">
                <Facebook size={18} />
              </a>
              <a href={COMPANY_INFO.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="social-link" id="footer-linkedin">
                <Linkedin size={18} />
              </a>
              <a href={COMPANY_INFO.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="social-link" id="footer-instagram">
                <Instagram size={18} />
              </a>
              <a href={COMPANY_INFO.social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="social-link" id="footer-youtube">
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="footer-col">
            <h6 className="footer-heading">Quick Links</h6>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/#courses">Courses</Link></li>
              <li><Link to="/career-check">Career Check</Link></li>
              <li><Link to="/#about">About Us</Link></li>
              <li><Link to="/admin/login">Admin</Link></li>
            </ul>
          </div>

          {/* Col 3: Our Courses */}
          <div className="footer-col">
            <h6 className="footer-heading">Our Courses</h6>
            <ul className="footer-links">
              {COURSES.map(course => (
                <li key={course.id}>
                  <Link to={`/course/${course.id}`}>{course.combinedTitle}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div className="footer-col">
            <h6 className="footer-heading">Contact Us</h6>
            <ul className="footer-contact-list">
              <li>
                <MapPin size={15} className="contact-icon" />
                <span>{COMPANY_INFO.address}</span>
              </li>
              <li>
                <Phone size={15} className="contact-icon" />
                <a href={`tel:${COMPANY_INFO.phone}`}>{COMPANY_INFO.phone}</a>
              </li>
              <li>
                <Mail size={15} className="contact-icon" />
                <a href={`mailto:${COMPANY_INFO.email}`}>{COMPANY_INFO.email}</a>
              </li>
            </ul>
            <div className="footer-hours">
              <span className="hours-dot" />
              <span>Mon–Sat, 9:00 AM – 6:00 PM</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {currentYear} TechU Innovation Labs Pvt. Ltd. All Rights Reserved.</p>
          <div className="footer-bottom-links">
            <a href="/">Privacy Policy</a>
            <a href="/">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

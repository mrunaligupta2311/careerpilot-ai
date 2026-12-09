import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import './Footer.css';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <Link to="/" className="brand footer-brand">
            <span className="brand-icon">C</span>
            <span>career<span className="brand-highlight">pilot</span></span>
            <span className="brand-ai">AI</span>
          </Link>
          <p>
            Make your next career move with clarity.
            Understand your strengths, improve your resume,
            and find your direction.
          </p>
        </div>

        <div className="footer-column">
          <h4>Platform</h4>
          <a href="/#features">Features</a>
          <a href="/#how-it-works">How it works</a>
          <a href="/#pricing">Pricing</a>
        </div>

        <div className="footer-column">
          <h4>Account</h4>
          <Link to="/login">Log in</Link>
          <Link to="/register">Create account</Link>
        </div>

        <div className="footer-column">
          <h4>Legal</h4>
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} CareerPilot AI. All rights reserved.</span>
        <span>Built for your next career move <ArrowUpRight size={14} /></span>
      </div>
    </footer>
  );
}

export default Footer;

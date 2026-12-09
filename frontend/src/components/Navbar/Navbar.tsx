import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Sun, Moon } from 'lucide-react';
import './Navbar.css';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('careerpilot-theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('careerpilot-theme', theme);
  }, [theme]);

  const closeMenu = () => setMenuOpen(false);
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">C<span>.</span></span>
          <span>career<span className="brand-highlight">pilot</span></span>
          <span className="brand-ai">AI</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
          <a href="/#features" onClick={closeMenu}>Platform</a>
          <a href="/#how-it-works" onClick={closeMenu}>How it works</a>
          <a href="/#pricing" onClick={closeMenu}>Pricing</a>
          <a href="/#about" onClick={closeMenu}>Our approach</a>
          <div className="mobile-nav-actions">
            <button className="theme-toggle mobile-theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <Link to="/login" onClick={closeMenu}>Log in</Link>
            <Link to="/register" className="nav-mobile-cta" onClick={closeMenu}>
              Get started <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>

        <div className="nav-actions">
          <button className="theme-toggle desktop-theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/register" className="nav-cta">
            Get started <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  );
}

export default Navbar;

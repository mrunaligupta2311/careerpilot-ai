import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Target, WandSparkles, CreditCard,
  Menu, X, LogOut, ChevronRight, Sparkles
} from 'lucide-react';
import './WorkspaceLayout.css';

const links = [
  { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/app/resume', label: 'My Resume', icon: FileText },
  { to: '/app/analyze', label: 'Job Analysis', icon: Target },
  { to: '/app/results', label: 'Match Results', icon: Sparkles },
  { to: '/app/tailor', label: 'Resume Tailoring', icon: WandSparkles },
  { to: '/app/pricing', label: 'Plans & Billing', icon: CreditCard },
];

export default function WorkspaceLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = links.find(link => link.to === location.pathname)?.label || 'Career workspace';

  const logout = () => {
    localStorage.removeItem('careerpilot_demo_user');
    navigate('/login');
  };

  return (
    <div className="workspace">
      <aside className={`workspace-sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="workspace-brand">
          <div className="brand-symbol"><Sparkles size={19} /></div>
          <span>CareerPilot<span className="brand-ai"> AI</span></span>
          <button className="sidebar-close" onClick={() => setOpen(false)}><X /></button>
        </div>

        <div className="sidebar-section-label">YOUR WORKSPACE</div>
        <nav className="workspace-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => `workspace-nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={17} />
              <span>{label}</span>
              {location.pathname === to && <span className="nav-active-dot" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-plan-card">
          <div className="plan-card-top"><Sparkles size={16} /><span>YOUR PLAN</span></div>
          <strong>Free Plan</strong>
          <p>2 job analyses per day</p>
          <button onClick={() => navigate('/app/pricing')}>Explore Premium <ChevronRight size={14} /></button>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">MG</div>
          <div className="user-details"><strong>Mrunali Gupta</strong><span>Free account</span></div>
          <button title="Log out" onClick={logout}><LogOut size={16} /></button>
        </div>
      </aside>

      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <main className="workspace-main">
        <header className="workspace-topbar">
          <button className="mobile-menu" onClick={() => setOpen(true)}><Menu /></button>
          <div className="topbar-breadcrumb">
            <span>CAREERPILOT</span><ChevronRight size={13} /><strong>{currentPage}</strong>
          </div>
          <div className="topbar-right">
            <span className="topbar-plan"><span /> FREE PLAN</span>
            <div className="topbar-avatar">MG</div>
          </div>
        </header>
        <div className="workspace-content"><Outlet /></div>
      </main>
    </div>
  );
}

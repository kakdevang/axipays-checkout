import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <rect width="28" height="28" rx="7" fill="#6366f1"/>
          <path d="M7 14h5l3-7 4 14 3-7h4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span>AXIPAYS</span>
      </div>
      <div className="nav-links">
        <Link to="/" className={pathname === '/' ? 'active' : ''}>Checkout</Link>
        <Link to="/dashboard" className={pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link>
      </div>
    </nav>
  );
}

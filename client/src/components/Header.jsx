import { NavLink } from 'react-router-dom';

export default function Header() {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="nav-logo">🎡</span>
        <span className="nav-title">SpinWheel</span>
      </div>
      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🎯 Spin
        </NavLink>
        <NavLink to="/manage" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          ⚙️ Manage
        </NavLink>
      </div>
    </nav>
  );
}
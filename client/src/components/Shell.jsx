import { NavLink, Link, useLocation } from 'react-router';
import { Icon } from './Icon.jsx';

const NAV = [
  { to: '/', label: 'Home', icon: 'puck', end: true },
  { to: '/map', label: 'Map', icon: 'pin' },
  { to: '/cup', label: 'Cup', icon: 'cup' },
  { to: '/timeline', label: 'Stick', icon: 'stick' },
  { to: '/play', label: 'Play', icon: 'target' },
];

export default function Shell({ children }) {
  const { pathname } = useLocation();
  const fullBleed = pathname === '/map' || pathname === '/play';
  return (
    <div className={`shell ${fullBleed ? 'shell--bleed' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label="PuckTales home">
          <span className="wordmark__puck" aria-hidden="true" />
          Puck<em>Tales</em>
        </Link>
        <nav className="topnav" aria-label="Main">
          {NAV.slice(1).map((n) => (
            <NavLink key={n.to} to={n.to} className="topnav__link">
              {n.label === 'Stick' ? 'Timeline' : n.label === 'Play' ? 'Home Ice' : n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main id="main" className="main">{children}</main>

      {!fullBleed && (
        <footer className="footer">
          <div className="rink-rule" aria-hidden="true" />
          <p>
            PuckTales is a personal project about hockey and the people who love it. Live NHL numbers come from
            the public NHL web API. Map data &copy; OpenStreetMap contributors.
          </p>
          <p className="footer__small">Not affiliated with the NHL or any league or club.</p>
        </footer>
      )}

      <nav className="tabbar" aria-label="Main">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className="tabbar__link">
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

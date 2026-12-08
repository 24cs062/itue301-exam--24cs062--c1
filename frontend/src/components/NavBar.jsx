import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  return <header className="topbar"><Link to={user ? '/my-appointments' : '/'} className="brand"><span className="brand-mark">M</span><span>MediSlot<small>CARE, MADE SIMPLE</small></span></Link>
    <nav>{user && <><Link to="/book">Book a visit</Link><Link to="/my-appointments">My appointments</Link>{role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}<span className="nav-user">{user.name}</span><button className="link-button" onClick={logout}>Sign out</button></>}</nav>
  </header>;
}

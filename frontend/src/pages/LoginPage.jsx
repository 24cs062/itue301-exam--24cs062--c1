import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/my-appointments" replace />;
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) }); login(result.user, result.token); navigate(result.user.role === 'doctor' ? '/doctor' : '/my-appointments'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <main className="login-layout"><section className="welcome-panel"><div className="orb orb-one"/><div className="orb orb-two"/><div className="welcome-copy"><span className="eyebrow light">YOUR HEALTH, IN GOOD HANDS</span><h1>Care that fits<br/>your day.</h1><p>Book a visit with trusted specialists and keep every appointment close at hand.</p><div className="trust-row"><span>✦ &nbsp;Specialist doctors</span><span>✦ &nbsp;Simple online booking</span></div></div><div className="welcome-foot">A calmer way to care for yourself.</div></section>
    <section className="login-side"><div className="login-card"><div className="mobile-brand"><span className="brand-mark">M</span> MediSlot</div><span className="eyebrow">WELCOME BACK</span><h2>Sign in to MediSlot</h2><p className="muted">Your next step toward feeling better starts here.</p><form onSubmit={submit}><label>Email address<input type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></label><label>Password<input type="password" required autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></label>{error && <p className="form-error">{error}</p>}<button className="primary-button full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span>→</span></button></form><p className="helper-note">Need an account? Ask the clinic to register you.</p></div><footer className="login-footer">© 2026 MediSlot Clinic</footer></section></main>;
}

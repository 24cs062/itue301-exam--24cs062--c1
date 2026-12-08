import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function DoctorPanel() {
  const { token, logout } = useAuth(); const [appointments, setAppointments] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const next = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
  useEffect(() => { let active = true; api('/appointments/doctor', { token }).then(data => { if (active) setAppointments(data.appointments); }).catch(e => { if (active) { if (e.status === 401) logout(); else setError('Unable to load appointments.'); } }).finally(() => active && setLoading(false)); return () => { active = false; }; }, [token, logout]);
  async function advance(a) { try { const result = await api(`/appointments/${a._id}/status`, { method: 'PATCH', token, body: JSON.stringify({ status: next[a.status] }) }); setAppointments(rows => rows.map(row => row._id === a._id ? { ...row, ...result.appointment } : row)); } catch (e) { setError(e.message); } }
  return <main className="page-shell"><div className="page-heading"><div><span className="eyebrow">CLINIC WORKSPACE</span><h1>Doctor panel</h1><p>Review visits and move each patient through their appointment.</p></div><div className="heading-icon">✚</div></div>{loading ? <div className="loading-state"><span className="spinner"/>Loading visits…</div> : error ? <p className="error-banner">{error}</p> : <div className="doctor-visit-list">{appointments.filter(a => a.status !== 'cancelled').map(a => <article className="doctor-visit" key={a._id}><div><span className="eyebrow">{a.timeSlot} · {new Date(a.date).toLocaleDateString('en-GB')}</span><h3>{a.patientId?.name || 'Patient visit'}</h3><p>{a.appointmentNo} · {a.visitType} · ₹{a.fee}</p></div><div className="visit-actions"><span className={`status-pill ${a.status === 'completed' ? 'green' : 'blue'}`}>{a.status}</span>{next[a.status] && <button className="primary-button" onClick={() => advance(a)}>Mark {next[a.status]} →</button>}</div></article>)}</div>}</main>;
}

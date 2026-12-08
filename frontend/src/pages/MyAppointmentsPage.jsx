import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth(); const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); const [typeFilter, setTypeFilter] = useState('All');
  useEffect(() => { let active = true; setLoading(true); api('/appointments/my', { token }).then(data => { if (active) setAppointments(data.appointments); }).catch(e => { if (!active) return; if (e.status === 401) { logout(); navigate('/', { replace: true }); } else setError('Unable to load your appointments. Please try again.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [token, logout, navigate]);
  const filtered = useMemo(() => appointments.filter(a => (statusFilter === 'All' || a.status === statusFilter) && (typeFilter === 'All' || a.visitType === typeFilter)), [appointments, statusFilter, typeFilter]);
  const cancel = useCallback(async (appointmentNo) => {
    const appointment = appointments.find(a => a.appointmentNo === appointmentNo); if (!appointment) return;
    try { const result = await api(`/appointments/${appointment._id}/cancel`, { method: 'PATCH', token }); setAppointments(current => current.map(a => a._id === appointment._id ? { ...a, ...result.appointment } : a)); }
    catch (e) { if (e.status === 401) { logout(); navigate('/', { replace: true }); } else setError(e.message); }
  }, [appointments, token, logout, navigate]);
  return <main className="page-shell"><div className="page-heading"><div><span className="eyebrow">YOUR CARE, ALL IN ONE PLACE</span><h1>My appointments</h1><p>View upcoming visits and keep track of your care.</p></div><div className="heading-icon">▤</div></div>
    <div className="filter-bar"><div className="filter-label"><strong>Appointments</strong><span>{appointments.length} total</span></div><label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>{['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map(s => <option key={s}>{s}</option>)}</select></label><label>Visit type<select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>{['All', 'in-person', 'video'].map(s => <option key={s}>{s}</option>)}</select></label></div>
    {loading && <div className="loading-state"><span className="spinner"/>Loading your appointments…</div>}{!loading && error && <p className="error-banner">{error}</p>}{!loading && !error && filtered.length === 0 && <div className="empty-state"><span>✦</span><h2>No appointments found</h2><p>Try changing your filters, or book a visit to get started.</p><a className="primary-button" href="/book">Book an appointment →</a></div>}
    <section className="appointment-list">{!loading && filtered.map(a => <AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name || 'Doctor'} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancel}/>)}</section></main>;
}

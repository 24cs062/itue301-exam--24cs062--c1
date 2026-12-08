import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const [doctors, setDoctors] = useState([]); const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ doctorId: '', date: '', timeSlot: '', visitType: 'in-person' });
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { let active = true; api('/doctors').then(d => { if (active) setDoctors(d.doctors); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const selectedDoctor = useMemo(() => doctors.find(d => d._id === form.doctorId), [doctors, form.doctorId]);
  const payableFee = selectedDoctor ? Math.round(selectedDoctor.consultationFee * (form.visitType === 'video' ? .8 : 1)) : null;
  async function submit(e) {
    e.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try { const data = await api('/appointments', { method: 'POST', token, body: JSON.stringify(form) }); setMessage(`Appointment booked. Your appointment number is ${data.appointment.appointmentNo}.`); setForm({ doctorId: '', date: '', timeSlot: '', visitType: 'in-person' }); }
    catch (err) { if (err.status === 401) logout(); setError(err.message); } finally { setBusy(false); }
  }
  return <main className="page-shell"><div className="page-heading"><div><span className="eyebrow">PLAN YOUR VISIT</span><h1>Book an appointment</h1><p>Choose a specialist, then pick a time that works for you.</p></div><div className="heading-icon">✚</div></div>
    <div className="booking-layout"><form className="form-card" onSubmit={submit}><div className="section-title"><span className="step-number">01</span><div><h2>Visit details</h2><p>Tell us what works for you.</p></div></div>
      <label>Doctor<select required value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })}><option value="">{loading ? 'Loading doctors…' : 'Choose a specialist'}</option>{doctors.filter(d => d.isAvailable).map(d => <option key={d._id} value={d._id}>{d.name} · {d.specialization} · ₹{d.consultationFee}</option>)}</select></label>
      <div className="two-fields"><label>Date<input required type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/></label><label>Time slot<select required value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })}><option value="">Choose a time</option>{slots.map(s => <option key={s}>{s}</option>)}</select></label></div>
      <label>Visit type<div className="visit-options"><label className={`visit-choice ${form.visitType === 'in-person' ? 'selected' : ''}`}><input type="radio" name="visitType" value="in-person" checked={form.visitType === 'in-person'} onChange={e => setForm({ ...form, visitType: e.target.value })}/><span>⌂</span><strong>In person</strong><small>Visit the clinic</small></label><label className={`visit-choice ${form.visitType === 'video' ? 'selected' : ''}`}><input type="radio" name="visitType" value="video" checked={form.visitType === 'video'} onChange={e => setForm({ ...form, visitType: e.target.value })}/><span>▣</span><strong>Video visit</strong><small>Meet from anywhere</small></label></div></label>
      {error && <p className="form-error">{error}</p>}{message && <p className="success-message">{message}</p>}
      <button className="primary-button full" disabled={busy || loading}>{busy ? 'Booking…' : 'Confirm appointment'} <span>→</span></button></form>
      <aside className="fee-card"><span className="fee-icon">₹</span><span className="eyebrow">YOUR VISIT</span><h2>Simple, clear pricing.</h2><p>Your consultation fee is shown before you book. Video appointments receive a 20% discount.</p><div className="fee-divider"/><div className="fee-line"><span>Consultation</span><strong>{selectedDoctor ? `₹${selectedDoctor.consultationFee}` : '—'}</strong></div>{form.visitType === 'video' && <div className="fee-line discount"><span>Video visit discount</span><strong>−20%</strong></div>}<div className="fee-total"><span>Payable fee</span><strong>{payableFee === null ? 'Select a doctor' : `₹${payableFee}`}</strong></div><small>Final fee is confirmed when your appointment is saved.</small></aside></div></main>;
}

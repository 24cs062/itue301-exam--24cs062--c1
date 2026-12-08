const statusColors = { booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: 'grey' };

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return <article className="appointment-card">
    <div className="appointment-head"><div><span className="eyebrow">APPOINTMENT</span><h3>{appointmentNo}</h3></div><span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span></div>
    <div className="appointment-grid"><div><span>Doctor</span><strong>{doctorName}</strong></div><div><span>Date &amp; time</span><strong>{formatDate(date)} · {timeSlot}</strong></div><div><span>Visit type</span><strong>{visitType === 'video' ? <><i className="video-tag">VIDEO</i> {visitType}</> : visitType}</strong></div><div><span>Fee</span><strong>₹{fee}</strong></div></div>
    {status === 'booked' && <button className="cancel-button" onClick={() => onCancel?.(appointmentNo)}>Cancel appointment</button>}
  </article>;
}

const events = require('../events/appointmentEvents');

events.on('appointment-booked', (details) => {
  (async () => {
    try {
      console.log(`[REMINDER] start ${new Date().toISOString()} ${details.appointmentNo}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`[REMINDER] done ${new Date().toISOString()} ${details.appointmentNo} — ${details.doctorName}, ${details.date} ${details.timeSlot}`);
    } catch (error) {
      console.error('[REMINDER] failed', error.message);
    }
  })().catch(error => console.error('[REMINDER] listener failed', error.message));
});

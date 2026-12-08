const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const mongoose = require('mongoose');
const NodeCache = require('node-cache');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const events = require('../events/appointmentEvents');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 15 });
const doctorCacheKey = 'doctors:all';
const safeAppointment = (doc) => doc.toObject ? doc.toObject() : doc;

router.post('/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone) return res.status(400).json({ success: false, message: 'Name, email, password and phone are required' });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashed, phone, role: 'patient' });
    res.status(201).json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.get('/doctors', async (req, res, next) => {
  try {
    const cached = cache.get(doctorCacheKey);
    if (cached) { res.set('X-Cache', 'HIT'); return res.json({ success: true, doctors: cached }); }
    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable').sort({ name: 1 }).lean();
    cache.set(doctorCacheKey, doctors);
    res.set('X-Cache', 'MISS').json({ success: true, doctors });
  } catch (error) { next(error); }
});

router.patch('/doctors/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid doctor id' });
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, [{ $set: { isAvailable: { $not: '$isAvailable' } } }], { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    cache.del(doctorCacheKey);
    res.json({ success: true, doctor });
  } catch (error) { next(error); }
});

router.post('/appointments', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable' });
    const conflict = await Appointment.findOne({ doctorId, date: req.appointmentDate, timeSlot, status: { $ne: 'cancelled' } }).select('_id');
    if (conflict) return res.status(409).json({ success: false, message: 'This doctor already has an appointment at that time' });
    const fee = Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1));
    const appointment = await Appointment.create({
      appointmentNo: `MS${Date.now()}${crypto.randomInt(100, 1000)}`,
      patientId: req.user.id, doctorId, date: req.appointmentDate, timeSlot, visitType, fee
    });
    res.status(201).json({ success: true, appointment: safeAppointment(appointment) });
    setImmediate(() => events.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo, doctorName: doctor.name,
      date: req.appointmentDate.toISOString().slice(0, 10), timeSlot
    }));
  } catch (error) { next(error); }
});

router.get('/appointments/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id }).sort({ date: -1 }).populate('doctorId', 'name specialization');
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
});

router.get('/appointments/doctor', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctorUser = await User.findById(req.user.id).select('name');
    const doctor = doctorUser && await Doctor.findOne({ name: doctorUser.name });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    const appointments = await Appointment.find({ doctorId: doctor._id }).sort({ date: -1, timeSlot: 1 }).populate('patientId', 'name phone').populate('doctorId', 'name specialization');
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
});

router.patch('/appointments/:id/cancel', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (String(appointment.patientId) !== req.user.id) return res.status(403).json({ success: false, message: 'You do not own this appointment' });
    if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    appointment.status = 'cancelled'; await appointment.save();
    const updated = await Appointment.findById(appointment._id).populate('doctorId', 'name specialization');
    res.json({ success: true, appointment: updated });
  } catch (error) { next(error); }
});

router.patch('/appointments/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });
    const nextStatus = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (nextStatus[appointment.status] !== req.body.status) return res.status(400).json({ success: false, message: 'Status must move to the next visit stage' });
    appointment.status = req.body.status; await appointment.save();
    res.json({ success: true, appointment });
  } catch (error) { next(error); }
});

module.exports = router;

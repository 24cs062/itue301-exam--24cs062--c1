require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/reminderListener');

const app = express();
app.use(cors());
app.use(requestLogger);
app.use(express.json());
app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'MediSlot API is running' }));
app.use('/api/v1', require('./routes/api'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(error.errors).map(e => e.message) });
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'A record with that unique value already exists' });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid value for ' + error.path });
  console.error('[ERROR]', error.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(port, () => console.log(`MediSlot API listening on ${port}`));
}).catch(error => {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
});

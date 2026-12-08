require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const doctors = [
    { name: 'Aarav Shah', specialization: 'Cardiology', consultationFee: 700, isAvailable: true },
    { name: 'Mira Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dev Mehta', specialization: 'Orthopedics', consultationFee: 850, isAvailable: false }
  ];
  for (const data of doctors) await Doctor.findOneAndUpdate({ name: data.name }, { $set: data }, { upsert: true, new: true, runValidators: true });
  console.log('Seeded 3 MediSlot doctors');
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error); process.exit(1); });

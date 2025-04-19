// utils/generateReservationNumber.js
import mongoose from 'mongoose';

const generateReservationNumber = async () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  
  // Create a unique ID for today's counter in the existing database
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Use a generic counters collection directly with the MongoDB driver
  const db = mongoose.connection.db;
  const countersCollection = db.collection('reservationcounters');
  
  // Atomically increment the counter
  const result = await countersCollection.findOneAndUpdate(
    { 
      _id: `reservation_${dateStr}`, 
      date: today 
    },
    { 
      $inc: { sequence: 1 },
      $setOnInsert: { date: today }
    },
    { 
      upsert: true,
      returnDocument: 'after'
    }
  );
  
  // Format the number with leading zeros
  const sequence = result.value ? result.value.sequence : 1;
  return `${dateStr}-${String(sequence).padStart(3, '0')}`;
};

export default generateReservationNumber;
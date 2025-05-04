// utils/generateReservationNumber.js
import mongoose from 'mongoose';

const generateReservationNumber = async () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  
  // Create a unique ID for today's counter
  const counterId = `reservation_${dateStr}`;
  
  // Use a generic counters collection directly with the MongoDB driver
  const db = mongoose.connection.db;
  const countersCollection = db.collection('reservationcounters');
  
  try {
    // First check if the counter exists
    const existingCounter = await countersCollection.findOne({ _id: counterId });
    
    let sequence = 1;
    
    if (existingCounter) {
      // If it exists, increment the sequence
      const result = await countersCollection.findOneAndUpdate(
        { _id: counterId },
        { $inc: { sequence: 1 } },
        { returnDocument: 'after' }
      );
      sequence = result.value ? result.value.sequence : 1;
    } else {
      // If it doesn't exist, create a new counter document
      await countersCollection.insertOne({
        _id: counterId,
        date: new Date(),
        sequence: 1
      });
    }
    
    // Format the number with leading zeros
    return `${dateStr}-${String(sequence).padStart(3, '0')}`;
  } catch (error) {
    console.error('Error generating reservation number:', error);
    
    // Fallback - generate a unique number using timestamp
    const timestamp = new Date().getTime();
    const randomSuffix = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${dateStr}-${randomSuffix}`;
  }
};

export default generateReservationNumber;
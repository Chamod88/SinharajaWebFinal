// utils/generateReservationNumber.js
import mongoose from 'mongoose';

/**
 * Generates a unique reservation number based on the current date and count
 * @returns {Promise<string>} The generated reservation number
 */
const generateReservationNumber = async () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  
  // Find the count of reservations created today
  const count = await mongoose.models.Reservation.countDocuments({
    createdAt: { 
      $gte: new Date().setHours(0, 0, 0, 0),
      $lt: new Date().setHours(23, 59, 59, 999) 
    }
  });
  
  // Generate reservation number: DOME-YYYYMMDD-XXX (where XXX is a sequential number)
  return `DOME-${dateStr}-${String(count + 1).padStart(3, '0')}`;
};

export default generateReservationNumber;
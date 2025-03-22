// resetdb.js
import mongoose from 'mongoose';
import dotenv from "dotenv";

// Load environment variables
dotenv.config();


// Import your models
import Reservation from './models/Reservation.js';
// Import other models as needed
// import User from './models/User.js';
// import Room from './models/Room.js';

async function resetDatabase() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Delete all documents from collections
    console.log('Clearing collections...');
    
    // Clear reservations
    const reservationResult = await Reservation.deleteMany({});
    console.log(`Deleted ${reservationResult.deletedCount} reservations`);
    
    // Add other collections as needed
    // const userResult = await User.deleteMany({});
    // console.log(`Deleted ${userResult.deletedCount} users`);
    
    // const roomResult = await Room.deleteMany({});
    // console.log(`Deleted ${roomResult.deletedCount} rooms`);
    
    console.log('Database reset complete!');
  } catch (error) {
    console.error('Error resetting database:', error);
  } finally {
    // Close the connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the function
resetDatabase();
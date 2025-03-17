// models/Reservation.js
import mongoose from 'mongoose';
import generateReservationNumber from '../utils/generateReservationNumber.js';
import calculateNights from '../utils/calculateNights.js';

const { Schema, model } = mongoose;

const ReservationSchema = new Schema(
  {
    // Reservation number (auto-generated)
    reservationNumber: {
      type: String,
      unique: true,
    },
    
    // Guest Information
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    idType: {
      type: String,
      enum: ['passport', 'drivingLicense', 'nationalId'],
      default: 'passport'
    },
    idNumber: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    
    // ... rest of the schema remains the same
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Auto-generate reservation number before saving
ReservationSchema.pre('save', async function(next) {
  // Only generate reservation number if it's a new document
  if (this.isNew) {
    this.reservationNumber = await generateReservationNumber();
  }
  
  next();
});

// Add virtual property for nights calculation
ReservationSchema.virtual('nights').get(function() {
  return calculateNights(this.checkInDate, this.checkOutDate);
});

// Add virtual property for full name
ReservationSchema.virtual('guestName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Add instance method to check if a reservation can be cancelled
ReservationSchema.methods.canBeCancelled = function() {
  return !['checkedIn', 'checkedOut', 'cancelled'].includes(this.status);
};

// Add static method to check for date conflicts
ReservationSchema.statics.checkAvailability = async function(checkInDate, checkOutDate, excludeReservationId = null) {
  const query = {
    status: { $nin: ['cancelled', 'checkedOut'] },
    $or: [
      // ... query conditions remain the same
    ]
  };
  
  // If updating an existing reservation, exclude it from the conflict check
  if (excludeReservationId) {
    query._id = { $ne: excludeReservationId };
  }
  
  const conflict = await this.findOne(query);
  return {
    available: !conflict,
    conflictingReservation: conflict
  };
};

const Reservation = model('Reservation', ReservationSchema);

export default Reservation;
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
      default: 'nationalId'
    },
    idNumber: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    
    // Dates & Options
    checkInDate: {
      type: Date,
      required: [true, 'Check-in date is required']
    },
    checkOutDate: {
      type: Date,
      required: [true, 'Check-out date is required']
    },
    checkInTime: {
      type: String,
      default: "14:00", // Default check-in at 2:00 PM
      validate: {
        validator: function(v) {
          return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v); // HH:MM format
        },
        message: props => `${props.value} is not a valid time format. Use HH:MM (24-hour format).`
      }
    },
    checkOutTime: {
      type: String,
      default: "12:00", // Default check-out at 12:00 PM
      validate: {
        validator: function(v) {
          return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v); // HH:MM format
        },
        message: props => `${props.value} is not a valid time format. Use HH:MM (24-hour format).`
      }
    },
    adults: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    children: {
      type: Number,
      default: 0,
      min: 0
    },
    specialRequests: {
      type: String,
      trim: true
    },
    
    // Packages & Add-ons
    packageId: {
      type: String,
      default: 'basic'
    },
    addOns: [{
      type: String
    }],
    
    // Status & Payment
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'checkedIn', 'checkedOut', 'cancelled'],
      default: 'pending'
    },
    advancePaymentDone: {
      type: Boolean,
      default: false
    },
    totalAmount: {
      type: Number,
      required: true
    },
    
    // Cancellation details
    cancellationDate: {
      type: Date
    },
    cancellationFee: {
      type: Number,
      default: 0
    },
    cancellationReason: {
      type: String
    },
    cancelledBy: {
      type: String
    },
    
    // System fields
    createdBy: {
      type: String,
      default: 'system'
    }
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


ReservationSchema.pre('validate', function(next) {
  if (this.checkOutDate <= this.checkInDate) {
    this.invalidate('checkOutDate', 'Check-out date must be after check-in date');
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
      // Check-in date falls within existing reservation
      {
        checkInDate: { $lte: new Date(checkInDate) },
        checkOutDate: { $gt: new Date(checkInDate) }
      },
      // Check-out date falls within existing reservation
      {
        checkInDate: { $lt: new Date(checkOutDate) },
        checkOutDate: { $gte: new Date(checkOutDate) }
      },
      // The new reservation completely overlaps an existing one
      {
        checkInDate: { $gte: new Date(checkInDate) },
        checkOutDate: { $lte: new Date(checkOutDate) }
      }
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
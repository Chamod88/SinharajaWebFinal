// models/Availability.js
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const AvailabilitySchema = new Schema(
  {
    date: {
      type: Date,
      required: true
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    isBlocked: {
      type: Boolean,
      default: false
    },
    blockReason: {
      type: String,
      trim: true
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation'
    },
    createdBy: {
      type: String,
      default: 'system'
    },
    updatedBy: {
      type: String,
      default: 'system'
    }
  },
  {
    timestamps: true
  }
);

// Add index on date for quicker lookups
AvailabilitySchema.index({ date: 1 }, { unique: true });

// Static method to check availability for a date range
AvailabilitySchema.statics.checkAvailability = async function(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Adjust time to start of day and end of day to ensure proper comparison
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  
  const unavailableDays = await this.find({
    date: { $gte: start, $lte: end },
    $or: [
      { isAvailable: false },
      { isBlocked: true }
    ]
  }).select('date blockReason').lean();
  
  return {
    isAvailable: unavailableDays.length === 0,
    unavailableDates: unavailableDays.map(day => ({
      date: day.date,
      reason: day.blockReason
    }))
  };
};

// Static method to get availability for a specific date
AvailabilitySchema.statics.getAvailabilityByDate = async function(date) {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  const availability = await this.findOne({ date: targetDate }).lean();
  
  // Return default availability if no record exists
  if (!availability) {
    return {
      date: targetDate,
      isAvailable: true,
      isBlocked: false
    };
  }
  
  return availability;
};

// Static method to get all availability for a date range
AvailabilitySchema.statics.getAvailabilityForRange = async function(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  
  return await this.find({
    date: { $gte: start, $lte: end }
  }).sort('date').lean();
};

// Static method to bulk update availability
AvailabilitySchema.statics.bulkUpdateAvailability = async function(availabilityData) {
  const bulkOps = availabilityData.map(item => ({
    updateOne: {
      filter: { date: item.date },
      update: { $set: item },
      upsert: true
    }
  }));
  
  return await this.bulkWrite(bulkOps);
};

const Availability = model('Availability', AvailabilitySchema);

export default Availability;
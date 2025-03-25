// models/Package.js
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const PackageSchema = new Schema(
  {
    packageId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Package price is required'],
      min: 0
    },
    priceType: {
      type: String,
      enum: ['perNight', 'perStay', 'perPerson'],
      default: 'perNight'
    },
    includes: [{
      type: String,
      trim: true
    }],
    imageUrl: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isPopular: {
      type: Boolean,
      default: false
    },
    sortOrder: {
      type: Number,
      default: 0
    },
    createdBy: {
      type: String,
      default: 'system'
    }
  },
  {
    timestamps: true
  }
);

// Create unique index for packageId
PackageSchema.index({ packageId: 1 }, { unique: true });

// Method to check if package exists by ID
PackageSchema.statics.checkExists = async function(packageId) {
  const count = await this.countDocuments({ packageId });
  return count > 0;
};

// Generate a slug from title
PackageSchema.pre('save', function(next) {
  if (!this.packageId) {
    // Generate packageId from title if not provided
    this.packageId = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 30);
  }
  next();
});

const Package = model('Package', PackageSchema);

export default Package;
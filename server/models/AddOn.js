// models/AddOn.js
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const AddOnSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Add-on name is required'],
      trim: true,
      unique: true
    },
    price: {
      type: Number,
      required: [true, 'Add-on price is required'],
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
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

// Create index for name
AddOnSchema.index({ name: 1 }, { unique: true });

const AddOn = model('AddOn', AddOnSchema);

export default AddOn;
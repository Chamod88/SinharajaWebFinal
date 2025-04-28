// models/Gallery.js
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const GallerySchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Image title is required'],
      trim: true
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['villa', 'rooms', 'amenities', 'surroundings', 'food', 'other'],
      default: 'other'
    },
    description: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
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

// Create index for category to allow quick filtering
GallerySchema.index({ category: 1 });
GallerySchema.index({ sortOrder: 1 });

const Gallery = model('Gallery', GallerySchema);

export default Gallery;
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const GallerySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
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

// Create index for sortOrder to allow quick sorting
GallerySchema.index({ sortOrder: 1 });

const Gallery = model('Gallery', GallerySchema);

export default Gallery;
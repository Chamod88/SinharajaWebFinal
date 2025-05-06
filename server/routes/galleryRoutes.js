// routes/galleryRoutes.js
import express from 'express';
import multer from 'multer';
import {
  getGalleryImages,
  getGalleryImage,
  createGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
  toggleGalleryImageStatus,
  updateGalleryPositions,
  uploadGalleryImage
} from '../controllers/galleryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for memory storage (for Cloudinary uploads)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Public routes
router.get('/', getGalleryImages);
router.get('/:id', getGalleryImage);

// Protected routes (admin only)
router.use(protect);
router.use(authorize('admin'));

// Important: Put the update-positions route BEFORE the :id routes
router.patch('/update-positions', updateGalleryPositions);

router.post('/', createGalleryImage);
router.put('/:id', updateGalleryImage);
router.patch('/:id', updateGalleryImage);
router.delete('/:id', deleteGalleryImage);
router.patch('/:id/toggle-status', toggleGalleryImageStatus);

// Upload route with multer middleware
router.post('/upload', upload.array('images', 10), uploadGalleryImage);

export default router;
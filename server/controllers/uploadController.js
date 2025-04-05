// server/controllers/uploadController.js
import cloudinary from '../config/cloudinary.js';
import asyncHandler from '../middleware/asyncHandler.js';

/**
 * @desc    Upload image to Cloudinary
 * @route   POST /api/upload/image
 * @access  Private
 */
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please upload an image file'
    });
  }

  try {
    // Get file buffer data from multer
    const fileBuffer = req.file.buffer;
    
    // Convert buffer to base64 string for Cloudinary
    const fileStr = `data:${req.file.mimetype};base64,${fileBuffer.toString('base64')}`;
    
    // Set folder based on the intended use of the image
    const folder = 'packages';
    
    // Upload to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(fileStr, {
      folder: `SinharajaGeoDom/${folder}`,
        resource_type: 'image',
        transformation: [
          { width: 1000, crop: 'limit' },  // Limit width to 1000px
          { quality: 'auto:good' },        // Auto optimize quality
          { format: 'auto' }               // Auto select best format
        ]
      });

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        public_id: uploadResult.public_id,
        url: uploadResult.secure_url
      }
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading image',
      error: error.message
    });
  }
});
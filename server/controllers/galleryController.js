// controllers/galleryController.js
import asyncHandler from "../middleware/asyncHandler.js";
import Gallery from "../models/Gallery.js";
import cloudinary from "../config/cloudinary.js";

/**
 * @desc    Get all gallery images with optional filtering
 * @route   GET /api/gallery
 * @access  Public
 */
export const getGalleryImages = asyncHandler(async (req, res) => {
    // Extract query parameters
    const { active, sort = "sortOrder" } = req.query;

    // Build query
    const query = {};

    // Filter by active status if provided
    if (active !== undefined) {
        query.isActive = active === "true";
    }

    // Determine sort order
    let sortOptions = { sortOrder: 1 }; // Default sort by sortOrder
    if (sort === "newest") {
        sortOptions = { createdAt: -1 };
    } else if (sort === "oldest") {
        sortOptions = { createdAt: 1 };
    } else if (sort === "name") {
        sortOptions = { name: 1 };
    }

    try {
        // Execute query
        const images = await Gallery.find(query).sort(sortOptions);

        res.status(200).json({
            success: true,
            count: images.length,
            data: images,
        });
    } catch (error) {
        console.error("Error fetching gallery images:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching gallery images",
            error: error.message,
        });
    }
});

/**
 * @desc    Get single gallery image by ID
 * @route   GET /api/gallery/:id
 * @access  Public
 */
export const getGalleryImage = asyncHandler(async (req, res) => {
    try {
        const image = await Gallery.findById(req.params.id);

        if (!image) {
            return res.status(404).json({
                success: false,
                message: "Gallery image not found",
            });
        }

        res.status(200).json({
            success: true,
            data: image,
        });
    } catch (error) {
        console.error("Error fetching gallery image:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid gallery image ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error fetching gallery image",
            error: error.message,
        });
    }
});

/**
 * @desc    Create a new gallery image
 * @route   POST /api/gallery
 * @access  Private/Admin
 */
export const createGalleryImage = asyncHandler(async (req, res) => {
    try {
        // Create the gallery image
        const galleryImage = await Gallery.create({
            ...req.body,
            createdBy: req.user?.id || "system",
        });

        res.status(201).json({
            success: true,
            message: "Gallery image created successfully",
            data: galleryImage,
        });
    } catch (error) {
        console.error("Error creating gallery image:", error);
        res.status(500).json({
            success: false,
            message: "Error creating gallery image",
            error: error.message,
        });
    }
});

/**
 * @desc    Update gallery image
 * @route   PUT/PATCH /api/gallery/:id
 * @access  Private/Admin
 */
export const updateGalleryImage = asyncHandler(async (req, res) => {
    try {
        let galleryImage = await Gallery.findById(req.params.id);

        if (!galleryImage) {
            return res.status(404).json({
                success: false,
                message: "Gallery image not found",
            });
        }

        // Update the gallery image
        galleryImage = await Gallery.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json({
            success: true,
            message: "Gallery image updated successfully",
            data: galleryImage,
        });
    } catch (error) {
        console.error("Error updating gallery image:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid gallery image ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error updating gallery image",
            error: error.message,
        });
    }
});

/**
 * @desc    Delete gallery image
 * @route   DELETE /api/gallery/:id
 * @access  Private/Admin
 */
export const deleteGalleryImage = asyncHandler(async (req, res) => {
    try {
        const galleryImage = await Gallery.findById(req.params.id);

        if (!galleryImage) {
            return res.status(404).json({
                success: false,
                message: "Gallery image not found",
            });
        }

        // Delete from Cloudinary first
        if (galleryImage.publicId) {
            await cloudinary.uploader.destroy(galleryImage.publicId);
        }

        // Then delete from database
        await galleryImage.deleteOne();

        res.status(200).json({
            success: true,
            message: "Gallery image deleted successfully",
            data: {},
        });
    } catch (error) {
        console.error("Error deleting gallery image:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid gallery image ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error deleting gallery image",
            error: error.message,
        });
    }
});

/**
 * @desc    Toggle gallery image active status
 * @route   PATCH /api/gallery/:id/toggle-status
 * @access  Private/Admin
 */
export const toggleGalleryImageStatus = asyncHandler(async (req, res) => {
    try {
        let galleryImage = await Gallery.findById(req.params.id);

        if (!galleryImage) {
            return res.status(404).json({
                success: false,
                message: "Gallery image not found",
            });
        }

        // Toggle the active status
        galleryImage.isActive = !galleryImage.isActive;
        await galleryImage.save();

        res.status(200).json({
            success: true,
            message: `Gallery image ${
                galleryImage.isActive ? "activated" : "deactivated"
            } successfully`,
            data: galleryImage,
        });
    } catch (error) {
        console.error("Error toggling gallery image status:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid gallery image ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error toggling gallery image status",
            error: error.message,
        });
    }
});

/**
 * @desc    Update gallery image positions (batch update)
 * @route   PATCH /api/gallery/update-positions
 * @access  Private/Admin
 */
export const updateGalleryPositions = asyncHandler(async (req, res) => {
    try {
        const { positions } = req.body;

        if (!positions || !Array.isArray(positions)) {
            return res.status(400).json({
                success: false,
                message: "Positions array is required",
            });
        }

        // Log the received data for debugging
        console.log("Received positions:", positions);

        // Validate each position has valid ID and sortOrder
        for (const item of positions) {
            if (!item.id || !mongoose.Types.ObjectId.isValid(item.id)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid gallery image ID format: ${item.id}`,
                });
            }

            if (typeof item.sortOrder !== "number") {
                return res.status(400).json({
                    success: false,
                    message: "Sort order must be a number",
                });
            }
        }

        // Create a bulk operation
        const operations = positions.map((item) => ({
            updateOne: {
                filter: { _id: mongoose.Types.ObjectId(item.id) },
                update: { sortOrder: item.sortOrder },
            },
        }));

        // Execute bulk operation
        await Gallery.bulkWrite(operations);

        res.status(200).json({
            success: true,
            message: "Gallery positions updated successfully",
            count: positions.length,
        });
    } catch (error) {
        console.error("Error updating gallery positions:", error);
        res.status(500).json({
            success: false,
            message: "Error updating gallery positions",
            error: error.message,
        });
    }
});
/**
 * @desc    Upload multiple images to Cloudinary and create gallery entries
 * @route   POST /api/gallery/upload
 * @access  Private/Admin
 */
export const uploadGalleryImage = asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Please upload at least one image file",
        });
    }

    try {
        const folder = "SinharajaGeoDom/gallery";
        const uploadedImages = [];

        // Process each file
        for (const file of req.files) {
            // Generate name based on timestamp and random string
            const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
            const randomString = Math.random().toString(36).substring(2, 8);
            const name = `image-${timestamp}-${randomString}`;

            // Get file buffer data from multer
            const fileBuffer = file.buffer;

            // Convert buffer to base64 string for Cloudinary
            const fileStr = `data:${file.mimetype};base64,${fileBuffer.toString(
                "base64"
            )}`;

            // Upload to Cloudinary
            const uploadResult = await cloudinary.uploader.upload(fileStr, {
                folder,
                resource_type: "image",
                transformation: [
                    { width: 1200, crop: "limit" }, // Limit width to 1200px
                    { quality: "auto:good" }, // Auto optimize quality
                    { format: "auto" }, // Auto select best format
                ],
            });

            // Create gallery entry in database
            const galleryImage = await Gallery.create({
                name,
                imageUrl: uploadResult.secure_url,
                publicId: uploadResult.public_id,
                isActive: true,
                createdBy: req.user?.id || "system",
            });

            uploadedImages.push(galleryImage);
        }

        res.status(201).json({
            success: true,
            message: `${uploadedImages.length} ${
                uploadedImages.length === 1 ? "image" : "images"
            } uploaded successfully`,
            data: uploadedImages,
        });
    } catch (error) {
        console.error("Cloudinary upload error:", error);
        res.status(500).json({
            success: false,
            message: "Error uploading images",
            error: error.message,
        });
    }
});

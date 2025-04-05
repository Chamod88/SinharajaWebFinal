// controllers/packageController.js
import asyncHandler from "../middleware/asyncHandler.js";
import Package from "../models/Package.js";

/**
 * @desc    Get all packages with optional filtering
 * @route   GET /api/packages
 * @access  Public
 */
export const getPackages = asyncHandler(async (req, res) => {
  // Extract query parameters
  const { active, popular, sort = 'createdAt' } = req.query;
  
  // Build query
  const query = {};
  
  // Filter by active status if provided
  if (active !== undefined) {
    query.isActive = active === 'true';
  }
  
  // Filter by popular status if provided
  if (popular !== undefined) {
    query.isPopular = popular === 'true';
  }
  
  // Determine sort order
  let sortOptions = { createdAt: -1 }; // Default sort by newest first
  if (sort === 'price') {
    sortOptions = { price: 1 };
  } else if (sort === '-price') {
    sortOptions = { price: -1 };
  } else if (sort === 'title') {
    sortOptions = { title: 1 };
  } else if (sort === '-title') {
    sortOptions = { title: -1 };
  } else if (sort === 'popular') {
    // Sort popular packages first
    sortOptions = { isPopular: -1, createdAt: -1 };
  }
  
  try {
    // Execute query
    const packages = await Package.find(query).sort(sortOptions);
    
    res.status(200).json({
      success: true,
      count: packages.length,
      data: packages
    });
  } catch (error) {
    console.error('Error fetching packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: error.message
    });
  }
});

/**
 * @desc    Get single package by ID
 * @route   GET /api/packages/:id
 * @access  Public
 */
export const getPackage = asyncHandler(async (req, res) => {
  try {
    const packageItem = await Package.findOne({ 
      $or: [
        { _id: req.params.id },
        { packageId: req.params.id }
      ]
    });
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: packageItem
    });
  } catch (error) {
    console.error('Error fetching package:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid package ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: error.message
    });
  }
});

/**
 * @desc    Create a new package
 * @route   POST /api/packages
 * @access  Private/Admin
 */
export const createPackage = asyncHandler(async (req, res) => {
  try {
    // Check if packageId is provided and already exists
    if (req.body.packageId) {
      const exists = await Package.checkExists(req.body.packageId);
      if (exists) {
        return res.status(400).json({
          success: false,
          message: `Package with ID '${req.body.packageId}' already exists`
        });
      }
    }
    
    // Create the package
    const packageItem = await Package.create({
      ...req.body,
      createdBy: req.user?.id || 'system'
    });
    
    res.status(201).json({
      success: true,
      message: 'Package created successfully',
      data: packageItem
    });
  } catch (error) {
    console.error('Error creating package:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Package with this ID already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating package',
      error: error.message
    });
  }
});

/**
 * @desc    Update package
 * @route   PUT/PATCH /api/packages/:id
 * @access  Private/Admin
 */
export const updatePackage = asyncHandler(async (req, res) => {
  try {
    let packageItem = await Package.findOne({ 
      $or: [
        { _id: req.params.id },
        { packageId: req.params.id }
      ]
    });
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }
    
    // Check if packageId is being changed and already exists
    if (req.body.packageId && req.body.packageId !== packageItem.packageId) {
      const exists = await Package.checkExists(req.body.packageId);
      if (exists) {
        return res.status(400).json({
          success: false,
          message: `Package with ID '${req.body.packageId}' already exists`
        });
      }
    }
    
    // Update the package
    packageItem = await Package.findByIdAndUpdate(
      packageItem._id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );
    
    res.status(200).json({
      success: true,
      message: 'Package updated successfully',
      data: packageItem
    });
  } catch (error) {
    console.error('Error updating package:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid package ID format'
      });
    }
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Package with this ID already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating package',
      error: error.message
    });
  }
});

/**
 * @desc    Delete package
 * @route   DELETE /api/packages/:id
 * @access  Private/Admin
 */
export const deletePackage = asyncHandler(async (req, res) => {
  try {
    const packageItem = await Package.findOne({ 
      $or: [
        { _id: req.params.id },
        { packageId: req.params.id }
      ]
    });
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }
    
    await packageItem.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Package deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Error deleting package:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid package ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error deleting package',
      error: error.message
    });
  }
});

/**
 * @desc    Toggle package active status
 * @route   PATCH /api/packages/:id/toggle-status
 * @access  Private/Admin
 */
export const togglePackageStatus = asyncHandler(async (req, res) => {
  try {
    let packageItem = await Package.findOne({ 
      $or: [
        { _id: req.params.id },
        { packageId: req.params.id }
      ]
    });
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }
    
    // Toggle the active status
    packageItem.isActive = !packageItem.isActive;
    await packageItem.save();
    
    res.status(200).json({
      success: true,
      message: `Package ${packageItem.isActive ? 'activated' : 'deactivated'} successfully`,
      data: packageItem
    });
  } catch (error) {
    console.error('Error toggling package status:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid package ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error toggling package status',
      error: error.message
    });
  }
});
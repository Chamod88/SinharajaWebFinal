// controllers/addOnController.js
import asyncHandler from "../middleware/asyncHandler.js";
import AddOn from "../models/AddOn.js";

/**
 * @desc    Get all add-ons
 * @route   GET /api/addons
 * @access  Public
 */
export const getAddOns = asyncHandler(async (req, res) => {
  // Extract query parameters
  const { active } = req.query;
  
  // Build query
  const query = {};
  
  // Filter by active status if provided
  if (active !== undefined) {
    query.isActive = active === 'true';
  }
  
  try {
    // Execute query
    const addOns = await AddOn.find(query).sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: addOns.length,
      data: addOns
    });
  } catch (error) {
    console.error('Error fetching add-ons:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching add-ons',
      error: error.message
    });
  }
});

/**
 * @desc    Get single add-on by ID
 * @route   GET /api/addons/:id
 * @access  Public
 */
export const getAddOn = asyncHandler(async (req, res) => {
  try {
    const addon = await AddOn.findById(req.params.id);
    
    if (!addon) {
      return res.status(404).json({
        success: false,
        message: 'Add-on not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: addon
    });
  } catch (error) {
    console.error('Error fetching add-on:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid add-on ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error fetching add-on',
      error: error.message
    });
  }
});

/**
 * @desc    Create a new add-on
 * @route   POST /api/addons
 * @access  Private/Admin
 */
export const createAddOn = asyncHandler(async (req, res) => {
  try {
    // Create the add-on
    const addon = await AddOn.create({
      name: req.body.name,
      price: req.body.price,
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
      createdBy: req.user?.id || 'system'
    });
    
    res.status(201).json({
      success: true,
      message: 'Add-on created successfully',
      data: addon
    });
  } catch (error) {
    console.error('Error creating add-on:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Add-on with this name already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating add-on',
      error: error.message
    });
  }
});

/**
 * @desc    Update add-on
 * @route   PUT/PATCH /api/addons/:id
 * @access  Private/Admin
 */
export const updateAddOn = asyncHandler(async (req, res) => {
  try {
    let addon = await AddOn.findById(req.params.id);
    
    if (!addon) {
      return res.status(404).json({
        success: false,
        message: 'Add-on not found'
      });
    }
    
    // Update the add-on with only allowed fields
    addon = await AddOn.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        price: req.body.price,
        isActive: req.body.isActive
      },
      {
        new: true,
        runValidators: true
      }
    );
    
    res.status(200).json({
      success: true,
      message: 'Add-on updated successfully',
      data: addon
    });
  } catch (error) {
    console.error('Error updating add-on:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid add-on ID format'
      });
    }
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Add-on with this name already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating add-on',
      error: error.message
    });
  }
});

/**
 * @desc    Delete add-on
 * @route   DELETE /api/addons/:id
 * @access  Private/Admin
 */
export const deleteAddOn = asyncHandler(async (req, res) => {
  try {
    const addon = await AddOn.findById(req.params.id);
    
    if (!addon) {
      return res.status(404).json({
        success: false,
        message: 'Add-on not found'
      });
    }
    
    await addon.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Add-on deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Error deleting add-on:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid add-on ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error deleting add-on',
      error: error.message
    });
  }
});

/**
 * @desc    Toggle add-on active status
 * @route   PATCH /api/addons/:id/toggle-status
 * @access  Private/Admin
 */
export const toggleAddOnStatus = asyncHandler(async (req, res) => {
  try {
    let addon = await AddOn.findById(req.params.id);
    
    if (!addon) {
      return res.status(404).json({
        success: false,
        message: 'Add-on not found'
      });
    }
    
    // Toggle the active status
    addon.isActive = !addon.isActive;
    await addon.save();
    
    res.status(200).json({
      success: true,
      message: `Add-on ${addon.isActive ? 'activated' : 'deactivated'} successfully`,
      data: addon
    });
  } catch (error) {
    console.error('Error toggling add-on status:', error);
    
    // Handle CastError for invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid add-on ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error toggling add-on status',
      error: error.message
    });
  }
});
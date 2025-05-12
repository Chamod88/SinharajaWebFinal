// src/scenes/invoice/utils/invoiceHelpers.js

/**
 * Format currency with LKR 
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
  }).format(amount);
};

/**
 * Get package name from package ID
 * @param {string} packageId - The package ID
 * @returns {string} The package name
 */
export const getPackageName = (packageId) => {
  if (!packageId) return "";

  const packages = {
      basic: "Basic Package",
      breakfast: "Breakfast Included",
      halfboard: "Half Board",
      fullboard: "Full Board",
      allInclusive: "All Inclusive",
  };

  return packages[packageId] || "";
};

/**
 * Get package details from package ID
 * @param {string} packageId - The package ID
 * @returns {Object} The package details with name and price
 */
export const getPackageDetails = (packageId) => {
  if (!packageId) return { name: "", price: 0 };

  const packages = {
      basic: { name: "Basic Package", price: 0 },
      breakfast: { name: "Breakfast Included", price: 25 },
      halfboard: { name: "Half Board", price: 50 },
      fullboard: { name: "Full Board", price: 75 },
      allInclusive: { name: "All Inclusive", price: 100 },
  };

  return packages[packageId] || { name: "", price: 0 };
};

/**
 * Get addon details from addon ID
 * @param {string} addonId - The addon ID
 * @returns {Object|null} The addon details with name and price, or null if not found
 */
export const getAddonDetails = (addonId) => {
  if (!addonId) return null;

  const addons = {
      airport: { name: "Airport Transfer", price: 30 },
      champagne: { name: "Welcome Champagne", price: 40 },
      spa: { name: "Spa Treatment", price: 90 },
      tour: { name: "City Tour", price: 50 },
  };

  return addons[addonId];
};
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

/**
 * Fetch package details from API
 * @param {Function} getPackageQuery - RTK Query hook to get package details
 * @param {string} packageId - The package ID to fetch
 * @returns {Promise<Object>} The package details with name and price
 */
export const fetchPackageDetails = async (getPackageQuery, packageId) => {
  if (!packageId) return { name: "", price: 0 };
  
  try {
    const result = await getPackageQuery(packageId).unwrap();
    if (result && result.data) {
      return {
        name: result.data.title,
        price: result.data.price,
      };
    }
  } catch (error) {
    console.error(`Error fetching package ${packageId}:`, error);
  }
  
  // Fallback to local data if API call fails
  return getPackageDetails(packageId);
};

/**
 * Fetch add-on details from API
 * @param {Function} getAddOnsQuery - RTK Query hook to get add-ons
 * @param {string} addonId - The add-on ID to fetch
 * @returns {Promise<Object|null>} The add-on details with name and price, or null if not found
 */
export const fetchAddonDetails = async (getAddOnsQuery, addonId) => {
  if (!addonId) return null;
  
  try {
    const result = await getAddOnsQuery().unwrap();
    if (result && result.data) {
      const addon = result.data.find(addon => 
        addon._id === addonId || addon.name === addonId
      );
      
      if (addon) {
        return {
          name: addon.name,
          price: addon.price,
        };
      }
    }
  } catch (error) {
    console.error(`Error fetching add-on ${addonId}:`, error);
  }
  
  // Fallback to local data if API call fails
  return getAddonDetails(addonId);
};
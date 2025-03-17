import calculateNights from './calculateNights.js';

/**
 * Available package prices
 */
export const PACKAGES = {
  basic: 0,
  breakfast: 25,
  halfboard: 50,
  fullboard: 75,
  allInclusive: 100
};

/**
 * Available add-on prices
 */
export const ADD_ONS = {
  airport: 30,
  champagne: 40,
  spa: 90,
  tour: 50
};

/**
 * Base price for the dome villa
 */
export const BASE_PRICE = 250;

/**
 * Calculate the total amount for a reservation
 * @param {Object} reservationData - Reservation data
 * @returns {number} The total amount
 */
export const calculateTotalAmount = (reservationData) => {
  const {
    checkInDate,
    checkOutDate,
    packageId = 'basic',
    addOns = []
  } = reservationData;
  
  // Calculate number of nights
  const nights = calculateNights(checkInDate, checkOutDate);
  if (nights === 0) return 0;
  
  // Calculate room cost
  const roomTotal = BASE_PRICE * nights;
  
  // Calculate package cost
  const packagePrice = (PACKAGES[packageId] || 0) * nights;
  
  // Calculate add-ons cost
  const addOnsTotal = addOns.reduce((total, addonId) => {
    return total + (ADD_ONS[addonId] || 0);
  }, 0);
  
  // Total amount
  return roomTotal + packagePrice + addOnsTotal;
};
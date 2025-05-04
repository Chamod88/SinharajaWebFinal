// server/utils/calculateTotalAmount.js
import calculateNights from './calculateNights.js';

/**
 * Calculate the total amount for a reservation
 * @param {Object} reservationData - Reservation data
 * @returns {number} The total amount
 */
export const calculateTotalAmount = (reservationData) => {
  // Extract relevant data with fallbacks
  const {
    checkInDate,
    checkOutDate,
    packagePrice = 0,
    addOnPrices = []
  } = reservationData;
  
  // Calculate number of nights
  const nights = calculateNights(checkInDate, checkOutDate);
  if (nights === 0) return 0;
  
  // Calculate package cost
  const packageTotal = packagePrice * nights;
  
  // Calculate add-ons cost (assuming addOnPrices is an array of numbers)
  const addOnsTotal = Array.isArray(addOnPrices) 
    ? addOnPrices.reduce((total, price) => total + (Number(price) || 0), 0)
    : 0;
  
  // Total amount
  return packageTotal + addOnsTotal;
};
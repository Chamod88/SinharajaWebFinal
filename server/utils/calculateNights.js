/**
 * Calculates the number of nights between two dates
 * @param {Date} checkInDate - The check-in date
 * @param {Date} checkOutDate - The check-out date
 * @returns {number} The number of nights
 */
const calculateNights = (checkInDate, checkOutDate) => {
    if (!checkInDate || !checkOutDate) return 0;
    
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };
  
  export default calculateNights;
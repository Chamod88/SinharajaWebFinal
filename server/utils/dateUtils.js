// utils/dateUtils.js

/**
 * Normalizes a date by removing time component (sets to 00:00:00)
 * @param {Date|string} date - Date to normalize
 * @returns {Date} Date with time set to 00:00:00
 */
export const normalizeDate = (date) => {
    const dateObj = new Date(date);
    return new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  };
  
  /**
   * Converts time string to minutes since midnight
   * @param {string} timeStr - Time in format HH:MM
   * @returns {number} Minutes since midnight
   */
  export const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  /**
   * Checks if two dates are the same calendar day
   * @param {Date|string} date1 - First date
   * @param {Date|string} date2 - Second date
   * @returns {boolean} True if dates are the same day
   */
  export const isSameCalendarDay = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };
  
  /**
   * Format date for API calls
   * @param {Date|string} date - Date to format
   * @returns {string} Formatted date in YYYY-MM-DD format
   */
  export const formatDateForApi = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  /**
   * Format date for display
   * @param {Date|string} date - Date to format
   * @returns {string} Formatted date in Month DD, YYYY format
   */
  export const formatDateForDisplay = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return d.toLocaleDateString('en-US', options);
  };
  
  /**
   * Calculate number of nights between two dates
   * @param {Date|string} checkIn - Check-in date
   * @param {Date|string} checkOut - Check-out date
   * @returns {number} Number of nights
   */
  export const calculateNights = (checkIn, checkOut) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };
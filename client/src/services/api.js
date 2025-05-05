// src/services/api.js
import axios from 'axios';

// Create axios instance with base URL from environment variables
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// API functions for availability
export const availabilityService = {
  // Check availability for a date range
  checkAvailability: async (checkInDate, checkOutDate) => {
    return api.post('/api/availability/check', {
      checkInDate,
      checkOutDate,
    });
  },
  
  // Get time-based availability (optional, for future use)
  getTimeSlots: async (date) => {
    return api.get(`/api/availability/time-slots?date=${date}`);
  },
};

export default api;
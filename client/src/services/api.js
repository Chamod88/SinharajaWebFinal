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

// API functions for packages
export const packageService = {
  // Get all packages (with optional filter for active packages)
  getPackages: async (activeOnly = true) => {
    const params = activeOnly ? { active: true } : {};
    try {
      const response = await api.get('/api/packages', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching packages:', error);
      throw error;
    }
  },
  
  // Get a single package by ID
  getPackage: async (packageId) => {
    try {
      const response = await api.get(`/api/packages/${packageId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching package ${packageId}:`, error);
      throw error;
    }
  }
};

export default api;
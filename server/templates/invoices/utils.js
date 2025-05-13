// templates/invoices/utils.js

/**
 * Format currency amount
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  /**
   * Calculate the Y position at the bottom of the table
   * @param {PDFDocument} doc - The PDFKit document
   * @param {Array} items - Invoice items
   * @param {number} startY - Starting Y position
   * @returns {number} The Y position at the bottom of the table
   */
  export const calculateTableBottom = (doc, items, startY) => {
    const rowHeight = 20;
    const headerHeight = 20;
    const totalHeight = headerHeight + (items.length * rowHeight);
    return startY + totalHeight + 20; // Add some padding
  };
  
  /**
   * Get status color
   * @param {string} status - Invoice status
   * @returns {string} Color hex code
   */
  export const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#10b981'; // green
      case 'overdue': return '#ef4444'; // red
      case 'draft': return '#6b7280'; // gray
      case 'sent': return '#3b82f6'; // blue
      case 'cancelled': return '#6b7280'; // gray
      default: return '#6b7280'; // default gray
    }
  };
// Shared utility functions for all pages

/**
 * Get data from localStorage
 * @param {string} key - localStorage key
 * @returns {Array} - Parsed data or empty array
 */
function getStorageData(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
}

/**
 * Save data to localStorage
 * @param {string} key - localStorage key
 * @param {Array} data - Data to save
 */
function saveStorageData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    alert('Error saving data. Please try again.');
  }
}

/**
 * Clear all data for a specific key
 * @param {string} key - localStorage key
 * @param {string} confirmMessage - Confirmation message
 */
function clearStorageData(key, confirmMessage) {
  if (confirm(confirmMessage || 'Are you sure you want to clear all data?')) {
    localStorage.removeItem(key);
    location.reload();
  }
}

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date
 */
function formatDate(date) {
  if (!date) return 'Date not specified';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;
  
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Calculate time ago from timestamp
 * @param {string} timestamp - ISO timestamp
 * @returns {string} - Time ago string
 */
function getTimeAgo(timestamp) {
  if (!timestamp) return 'Recently';
  
  const now = new Date();
  const past = new Date(timestamp);
  
  if (isNaN(past.getTime())) return 'Invalid date';
  
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  
  return past.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Validate image file
 * @param {File} file - Image file
 * @param {number} maxSizeMB - Maximum size in MB
 * @returns {boolean} - True if valid
 */
function validateImageFile(file, maxSizeMB = 5) {
  // Check file type
  if (!file.type.startsWith('image/')) {
    alert('Please select an image file (JPEG, PNG, etc.)');
    return false;
  }
  
  // Check file size
  if (file.size > maxSizeMB * 1024 * 1024) {
    alert(`Image size should be less than ${maxSizeMB}MB`);
    return false;
  }
  
  return true;
}

/**
 * Read image file as Data URL
 * @param {File} file - Image file
 * @returns {Promise<string>} - Data URL
 */
function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

/**
 * Initialize mobile-friendly features
 */
function initMobileFeatures() {
  // Add touch-friendly class for mobile
  if ('ontouchstart' in window || navigator.maxTouchPoints) {
    document.body.classList.add('touch-device');
  }
  
  // Prevent zoom on double-tap for better UX
  let lastTouchEnd = 0;
  document.addEventListener('touchend', function(event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, false);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initMobileFeatures);

// Export functions for module usage (if using modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getStorageData,
    saveStorageData,
    clearStorageData,
    formatDate,
    getTimeAgo,
    validateImageFile,
    readImageFile
  };
}

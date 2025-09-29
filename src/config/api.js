// API Configuration for different environments

// Detect if we're in Cloud Shell environment
const isCloudShell = window.location.hostname.includes('cloudshell.dev');
const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// Configure API base URL based on environment
let API_BASE_URL;

if (isCloudShell) {
  // In Cloud Shell, use same domain with different port
  const currentDomain = window.location.hostname;
  const port = '5000'; // Backend port
  API_BASE_URL = `https://${currentDomain.replace('8081-', '5000-')}`;
} else if (isLocal) {
  // Local development
  API_BASE_URL = 'http://localhost:5000';
} else {
  // Production or other environment
  API_BASE_URL = 'http://127.0.0.1:5000';
}

console.log('=== API CONFIG DEBUG ===');
console.log('Current hostname:', window.location.hostname);
console.log('Current full URL:', window.location.href);
console.log('Is Cloud Shell:', isCloudShell);
console.log('Is Local:', isLocal);
console.log('Final API Base URL:', API_BASE_URL);
console.log('========================');

export { API_BASE_URL };

// Helper function to build API URLs
export const buildApiUrl = (endpoint, params = '') => {
  return `${API_BASE_URL}${endpoint}${params}`;
};
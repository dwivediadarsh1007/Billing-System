// Module-level in-memory token cache — survives hot-reloads and localStorage timing issues
let _token = null;
let _user = null;

// Initialize from localStorage immediately on module load
try {
  _token = localStorage.getItem('token') || null;
  const savedUser = localStorage.getItem('user');
  _user = savedUser ? JSON.parse(savedUser) : null;
} catch (e) {
  console.warn('Failed to read auth from localStorage:', e);
}

// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://billing-backend-db3o.onrender.com/api';

class ApiService {
  // Get stored token — check in-memory first, then localStorage
  getToken() {
    return _token || localStorage.getItem('token') || null;
  }

  // Set token — write to both memory and localStorage
  setToken(token) {
    _token = token;
    try { localStorage.setItem('token', token); } catch (e) {}
  }

  // Remove token
  removeToken() {
    _token = null;
    try { localStorage.removeItem('token'); } catch (e) {}
  }

  // Get stored user — check in-memory first, then localStorage
  getUser() {
    if (_user) return _user;
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (e) { return null; }
  }

  // Set user — write to both memory and localStorage
  setUser(user) {
    _user = user;
    try { localStorage.setItem('user', JSON.stringify(user)); } catch (e) {}
  }

  // Remove user
  removeUser() {
    _user = null;
    try { localStorage.removeItem('user'); } catch (e) {}
  }

  // Make API request with authentication
  async apiCall(endpoint, config = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(config.headers || {})
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const fetchConfig = {
      ...config,
      headers
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchConfig);
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response received:', text.substring(0, 100));
        
        if (response.status === 404) {
          throw new Error('Endpoint not found (404). Please restart your backend server to apply updates.');
        }
        throw new Error(`Server returned a non-JSON response (${response.status}).`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Authentication APIs
  async register(userData) {
    return this.apiCall('/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async login(credentials) {
    return this.apiCall('/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  async logout() {
    this.removeToken();
    this.removeUser();
  }

  // Product APIs
  async getProducts() {
    return this.apiCall('/products');
  }

  async saveProduct(productData) {
    return this.apiCall('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  }

  async bulkSaveProducts(productsData) {
    // Both single and bulk now use the unified /products endpoint
    return this.apiCall('/products', {
      method: 'POST',
      body: JSON.stringify(productsData)
    });
  }

  async deleteProduct(productId) {
    return this.apiCall(`/products/${productId}`, {
      method: 'DELETE'
    });
  }

  // Customer APIs
  async getCustomers() {
    return this.apiCall('/customers');
  }

  async saveCustomer(customerData) {
    return this.apiCall('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData)
    });
  }

  // Health check
  async healthCheck() {
    return this.apiCall('/health');
  }

  // Business Info APIs
  async getBusinessInfo() {
    return this.apiCall('/business');
  }

  async saveBusinessInfo(businessData) {
    return this.apiCall('/business', {
      method: 'POST',
      body: JSON.stringify(businessData)
    });
  }

  // Settings APIs
  async getSettings() {
    return this.apiCall('/settings');
  }

  async saveSettings(settings) {
    return this.apiCall('/settings', {
      method: 'POST',
      body: JSON.stringify(settings)
    });
  }

  // Upload business logo
  async uploadLogo(file) {
    const formData = new FormData();
    formData.append('logo', file);
    
    return fetch(`${API_BASE_URL}/upload-logo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`
      },
      body: formData
    }).then(response => response.json());
  }

  // Invoice APIs
  async getInvoices() {
    return this.apiCall('/invoices');
  }

  async saveInvoice(invoiceData) {
    return this.apiCall('/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData)
    });
  }

  async updateInvoice(invoiceId, invoiceData) {
    return this.apiCall(`/invoices/${invoiceId}`, {
      method: 'PUT',
      body: JSON.stringify(invoiceData)
    });
  }

  async deleteInvoice(invoiceId) {
    return this.apiCall(`/invoices/${invoiceId}`, {
      method: 'DELETE'
    });
  }

  // Stock History APIs
  async getStockHistory() {
    return this.apiCall('/stock-history');
  }

  async saveStockHistory(stockEntry) {
    return this.apiCall('/stock-history', {
      method: 'POST',
      body: JSON.stringify(stockEntry)
    });
  }

  // Customer Management APIs
  async updateCustomer(customerId, customerData) {
    return this.apiCall(`/customers/${customerId}`, {
      method: 'PUT',
      body: JSON.stringify(customerData)
    });
  }

  async deleteCustomer(customerId) {
    return this.apiCall(`/customers/${customerId}`, {
      method: 'DELETE'
    });
  }
}

export default new ApiService();

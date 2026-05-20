// Data caching service for optimizing API calls and improving performance
class DataCache {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  // Generate cache key
  generateKey(type, userId, params = {}) {
    const paramStr = Object.keys(params).sort().map(key => `${key}:${params[key]}`).join(',');
    return `${type}_${userId}_${paramStr}`;
  }

  // Get data from cache
  get(type, userId, params = {}) {
    const key = this.generateKey(type, userId, params);
    const cached = this.cache.get(key);
    
    if (!cached) {
      return null;
    }

    // Check if cache is expired
    if (Date.now() - cached.timestamp > this.cacheTimeout) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  // Set data in cache
  set(type, userId, data, params = {}) {
    const key = this.generateKey(type, userId, params);
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  // Invalidate cache for specific type
  invalidate(type, userId) {
    const keysToDelete = [];
    for (const key of this.cache.keys()) {
      if (key.startsWith(`${type}_${userId}`)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach(key => this.cache.delete(key));
  }

  // Clear all cache
  clear() {
    this.cache.clear();
  }

  // Get cache size (for debugging)
  size() {
    return this.cache.size;
  }
}

// Optimized API service with caching
class OptimizedApiService {
  constructor() {
    this.cache = new DataCache();
    this.pendingRequests = new Map(); // Prevent duplicate requests
  }

  // Make API request with caching and deduplication
  async apiCallWithCache(endpoint, options = {}, cacheKey = null) {
    const token = localStorage.getItem('token');
    const userId = JSON.parse(localStorage.getItem('user') || '{}')?.id;
    
    // Check cache first
    if (cacheKey && userId) {
      const cachedData = this.cache.get(cacheKey, userId);
      if (cachedData) {
        console.log(`📦 Cache hit for ${cacheKey}`);
        return { success: true, ...cachedData, fromCache: true };
      }
    }

    // Check if request is already pending
    const requestKey = `${endpoint}_${JSON.stringify(options)}`;
    if (this.pendingRequests.has(requestKey)) {
      console.log(`⏳ Request deduplicated for ${endpoint}`);
      return this.pendingRequests.get(requestKey);
    }

    // Make the request
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    const requestPromise = fetch(`${API_BASE_URL}${endpoint}`, config)
      .then(response => response.json())
      .then(data => {
        // Cache successful responses
        if (cacheKey && userId && data.success) {
          this.cache.set(cacheKey, userId, data);
        }
        return data;
      })
      .catch(error => {
        console.error('API Error:', error);
        throw error;
      })
      .finally(() => {
        // Remove from pending requests
        this.pendingRequests.delete(requestKey);
      });

    // Store pending request
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }

  // Batch multiple API calls
  async batchApiCall(requests) {
    const promises = requests.map(({ endpoint, options, cacheKey }) => 
      this.apiCallWithCache(endpoint, options, cacheKey)
    );
    
    try {
      const results = await Promise.all(promises);
      return results;
    } catch (error) {
      console.error('Batch API call error:', error);
      throw error;
    }
  }

  // Invalidate cache when data changes
  invalidateCache(type) {
    const userId = JSON.parse(localStorage.getItem('user') || '{}')?.id;
    if (userId) {
      this.cache.invalidate(type, userId);
    }
  }

  // Get cache statistics
  getCacheStats() {
    return {
      size: this.cache.size(),
      pendingRequests: this.pendingRequests.size
    };
  }
}

// Create singleton instance
const optimizedApi = new OptimizedApiService();

export default optimizedApi;

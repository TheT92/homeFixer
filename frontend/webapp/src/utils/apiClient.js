import { tokenManager } from './tokenManager';

// 基础 API 配置
// Basic API configuration
const API_BASE_URL = '/api';

// 全局错误处理函数
// Global error handling function
const handleResponseError = (response, endpoint) => {
  if (response.status === 401) {
    // 清除token并跳转到登录页
    // Clear token and redirect to login page
    tokenManager.removeToken();
    // 触发全局事件，通知应用需要跳转登录
    // Trigger global event to notify app needs to redirect to login
    window.dispatchEvent(new CustomEvent('unauthorized', { 
      detail: { endpoint, status: 401 } 
    }));
    throw new Error('Unauthorized: Please login again');
  }
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
};

// 创建带认证的请求头
// Create request headers with authentication
const createAuthHeaders = (customHeaders = {}) => {
  const token = tokenManager.getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// 创建不带认证的请求头（用于登录等不需要token的请求）
// Create request headers without authentication (for login and other requests that don't need token)
const createBasicHeaders = (customHeaders = {}) => {
  return {
    'Content-Type': 'application/json',
    ...customHeaders,
  };
};

// 通用请求函数
// General request function
export const apiClient = {
  // GET 请求
  // GET request
  get: async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: createAuthHeaders(options.headers),
      ...options,
    });

    handleResponseError(response, endpoint);
    return response.json();
  },

  // POST 请求
  // POST request
  post: async (endpoint, data, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: createAuthHeaders(options.headers),
      body: JSON.stringify(data),
      ...options,
    });

    handleResponseError(response, endpoint);
    return response.json();
  },

  // PUT 请求
  // PUT request
  put: async (endpoint, data, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: createAuthHeaders(options.headers),
      body: JSON.stringify(data),
      ...options,
    });

    handleResponseError(response, endpoint);
    return response.json();
  },

  // DELETE 请求
  // DELETE request
  delete: async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: createAuthHeaders(options.headers),
      ...options,
    });

    handleResponseError(response, endpoint);
    return response.json();
  },

  // 原始 fetch 方法（用于特殊需求）
  // Raw fetch method (for special requirements)
  fetch: async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: createAuthHeaders(options.headers),
    });

    handleResponseError(response, url);
    return response.json();
  },

  // 不需要认证的 POST 请求（用于登录、注册等）
  // POST request without authentication (for login, registration, etc.)
  postWithoutAuth: async (endpoint, data, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: createBasicHeaders(options.headers),
      body: JSON.stringify(data),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  },

  // 不需要认证的 GET 请求
  // GET request without authentication
  getWithoutAuth: async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: createBasicHeaders(options.headers),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  }
}; 
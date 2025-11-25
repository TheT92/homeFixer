import React, { createContext, useContext, useState, useEffect } from 'react';
import { tokenManager } from '../utils/tokenManager';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 检查用户是否已登录
  // Check if user is logged in
  const checkAuth = async () => {
    try {
      if (tokenManager.hasToken()) {
        setIsAuthenticated(true);
      } else {
        tokenManager.removeToken();
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      const { status } = { ...error }
      if (status == 401) {
        // token 可能已过期，清除它
        // Token may have expired, clear it
        tokenManager.removeToken();
        setUser(null);
        setIsAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  };

  // 处理401未授权
  // Handle 401 unauthorized
  const handleUnauthorized = () => {
    console.log('Handling unauthorized access');
    tokenManager.removeToken();
    setUser(null);
    setIsAuthenticated(false);
    // 触发全局事件，让路由组件处理跳转
    // Trigger global event to let route component handle navigation
    window.dispatchEvent(new CustomEvent('redirectToLogin'));
  };

  // 监听全局401事件
  // Listen for global 401 events
  useEffect(() => {
    const handleUnauthorizedEvent = (event) => {
      console.log('Unauthorized event received:', event.detail);
      handleUnauthorized();
    };

    const handleRedirectEvent = () => {
      console.log('Redirect to login event received');
      // 这里可以添加其他处理逻辑
      // Additional processing logic can be added here
    };

    window.addEventListener('unauthorized', handleUnauthorizedEvent);
    window.addEventListener('redirectToLogin', handleRedirectEvent);

    return () => {
      window.removeEventListener('unauthorized', handleUnauthorizedEvent);
      window.removeEventListener('redirectToLogin', handleRedirectEvent);
    };
  }, []);

  // Login
  const login = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  // Logout
  const logout = () => {
    tokenManager.removeToken();
    setUser(null);
    setIsAuthenticated(false);
    // 触发全局事件，让路由组件处理跳转
    // Trigger global event to let route component handle navigation
    window.dispatchEvent(new CustomEvent('redirectToLogin'));
  };

  // Check authentication status when component mounts
  useEffect(() => {
    checkAuth();
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    checkAuth,
    handleUnauthorized,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 
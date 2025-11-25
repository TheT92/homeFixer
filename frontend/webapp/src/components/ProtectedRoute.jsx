import React, { useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // 监听401未授权事件和重定向事件
  // Listen for 401 unauthorized events and redirect events
  useEffect(() => {
    const handleUnauthorized = (event) => {
      console.log('Unauthorized access detected:', event.detail);
      // 这里可以添加额外的处理逻辑，比如显示提示信息
      // Additional processing logic can be added here, such as displaying prompt messages
    };

    const handleRedirectToLogin = () => {
      console.log('Redirecting to login page');
      navigate('/login');
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    window.addEventListener('redirectToLogin', handleRedirectToLogin);

    return () => {
      window.removeEventListener('unauthorized', handleUnauthorized);
      window.removeEventListener('redirectToLogin', handleRedirectToLogin);
    };
  }, [navigate]);

  // 如果正在加载，显示加载状态
  // If loading, show loading state
  if (loading) {
    return <LoadingSpinner />;
  }

  // 如果未认证，重定向到登录页
  // If not authenticated, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 如果已认证，渲染子组件
  // If authenticated, render child components
  return children;
};

export default ProtectedRoute;

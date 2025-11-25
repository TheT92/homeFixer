import { apiClient } from '../utils/apiClient';
import { tokenManager } from '../utils/tokenManager';

// 登录 API - 使用不需要认证的客户端
export const apiLogin = async (data) => {
  const result = await apiClient.postWithoutAuth('/admin/login', data);
  
  // 检查响应格式并存储 token
  if (result.status === 200 && result.data) {
    tokenManager.setToken(result.data);
  }
  
  return result;
};

// 登出 API
export const apiLogout = async () => {
  tokenManager.removeToken();
};

// 获取用户列表 - 管理端
export const apiGetUsers = async (page = 1, size = 10) => {
  return apiClient.get(`/admin/users?page=${page}&size=${size}`);
};

// 获取用户详情 - 管理端
export const apiGetUserDetail = async (userId) => {
  return apiClient.get(`/admin/users/${userId}`);
};

// 搜索用户 - 管理端
export const apiSearchUsers = async (keyword, page = 1, size = 10) => {
  return apiClient.get(`/admin/users/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
};

export const apiGetDashboardData = async () => {
  return apiClient.get('/admin/dashboard');
}
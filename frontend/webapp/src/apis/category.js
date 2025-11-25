import { apiClient } from '../utils/apiClient';

// 获取分类列表
export const apiGetCategories = async (page = 1, size = 10) => {
  return apiClient.get(`/admin/categories?page=${page}&size=${size}`);
};

// 搜索分类
export const apiSearchCategories = async (keyword, page = 1, size = 10) => {
  return apiClient.get(`/admin/categories/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
};

// 创建分类
export const apiCreateCategory = async (name) => {
  return apiClient.post('/admin/categories', { name });
};

// 删除分类
export const apiDeleteCategory = async (id) => {
  return apiClient.delete(`/admin/categories/${id}`);
};

// 获取分类详情
export const apiGetCategoryById = async (id) => {
  return apiClient.get(`/admin/categories/${id}`);
};





































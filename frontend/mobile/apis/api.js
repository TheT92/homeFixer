import axios from 'axios';
import { BASE_URL } from "../constants";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXCLUDE_ROUTERS } from '../constants';

// 创建全局导航引用
// Create global navigation reference
let navigationRef = null;

// 设置导航引用的函数
// Function to set navigation reference
export const setNavigationRef = (ref) => {
  navigationRef = ref;
};

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10秒
  // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const { url } = { ...config };
    if (!EXCLUDE_ROUTERS.includes(url)) {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 添加响应拦截器
// Add response interceptor
api.interceptors.response.use(
  (response) => {
    // 成功响应（2xx）会走这里
    // Successful response (2xx) goes here
    return response;
  },
  async (error) => {
    // 错误响应（4xx/5xx）会走这里
    // Error response (4xx/5xx) goes here
    if (error.response?.status === 401) {
      // 清除token
      // Clear token
      await AsyncStorage.removeItem('userToken');
      // 跳转到登录页
      // Navigate to login page
      if (navigationRef) {
        navigationRef.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    }
    return Promise.reject(error);
  }
);

export default api;

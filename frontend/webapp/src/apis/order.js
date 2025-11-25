import { apiClient } from '../utils/apiClient';

// get user orders list
export const apiGetUserOrders = async () => {
  const result = await apiClient.get('/user/orders/123');
  return result;
};

export const apiCreateOrder = async (data) => {
  const result = await apiClient.post('/order/add', data);
  return result;
};

// 获取订单列表 (管理员)
export const apiGetOrders = async (page = 1, size = 10) => {
  return apiClient.get(`/admin/orders?page=${page}&size=${size}`);
};

// 搜索订单 (管理员)
export const apiSearchOrders = async (keyword, page = 1, size = 10) => {
  return apiClient.get(`/admin/orders/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
};

// 按状态获取订单 (管理员)
export const apiGetOrdersByState = async (state, page = 1, size = 10) => {
  return apiClient.get(`/admin/orders/state/${state}?page=${page}&size=${size}`);
};

// 获取订单详情 (管理员)
export const apiGetOrderDetail = async (orderId) => {
  return apiClient.get(`/admin/orders/${orderId}`);
};
import { apiClient } from '../utils/apiClient';

// 更新用户信息
export const apiUpdateWorkerInfo = async (workerData) => {
  return apiClient.put('/worker/info', workerData);
};

// 工人上线
export const apiWorkerOnline = async (data) => {
  const result = await apiClient.post('/worker/online', data);
  return result;
}

// 获取工人列表 (管理员)
export const apiGetWorkers = async (page = 1, size = 10) => {
  return apiClient.get(`/admin/workers?page=${page}&size=${size}`);
};

// 获取工人详情 (管理员)
export const apiGetWorkerDetail = async (workerId) => {
  return apiClient.get(`/admin/workers/${workerId}`);
};

// 搜索工人 (管理员)
export const apiSearchWorkers = async (keyword, page = 1, size = 10) => {
  return apiClient.get(`/admin/workers/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
};

// Block工人 (管理员)
export const apiBlockWorker = async (workerId, blockUntil) => {
  return apiClient.post(`/admin/workers/${workerId}/block`, { blockUntil });
};

// Unblock工人 (管理员)
export const apiUnblockWorker = async (workerId) => {
  return apiClient.post(`/admin/workers/${workerId}/unblock`);
};
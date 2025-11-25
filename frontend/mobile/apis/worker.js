import api from "./api";

export const apiWorkerLogin = (data) => api.post(`/worker/login`, { ...data });
export const apiWorkerSignup = (data) => api.post(`/worker/signup`, { ...data });
export const apiGetWorkerInfo = () => api.get(`/worker/workerInfo`);
export const apiUpdateWorkerProfile = (data) => api.post('/worker/workerInfo', { ...data });
export const apiGetWorkerOnlineState = () => api.get(`/worker/onlineState`);
export const apiOnline = () => api.get(`/worker/online`);
export const apiOffline = () => api.get(`/worker/offline`);
export const apiUpdateWorkerCategories = (categoryIds) => api.post(`/worker/updateWorkerCategories`, {categoryIds});

export const apiWorkerChangePassword = (data) => api.post('/worker/changePassword', { ...data });
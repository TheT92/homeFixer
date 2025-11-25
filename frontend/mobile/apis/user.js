import api from "./api";

export const apiLogin = (data) => api.post(`/user/login`, { ...data });
export const apiGetUserInfo = () => api.get(`/user/userInfo`);
export const apiGetUserAddresses = () => api.get(`/user/myAddresses`);
export const apiCreateAddress = (data) => api.post(`/user/createAddress`, {...data});
export const apiDeleteAddress = (addressId) => api.delete(`/user/deleteAddress/${addressId}`);
export const apiSignup = (data) => api.post(`/user/signup`, { ...data });
export const apiUpdateUserProfile = (data) => api.post('/user/userInfo', { ...data });
export const apiChangePassword = (data) => api.post('/user/changePassword', { ...data });
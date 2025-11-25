import api from "./api";

export const apiGetUserOrders = () => api.get(`/order/myOrders`);
export const apiGetWorkerOrders = () => api.get(`/order/worker/myOrders`);
export const apiCreateOrder = (data) => {
  const formData = new FormData();
  
  // Add order basic information as JSON string
  const orderData = {
    title: data.title,
    description: data.description,
    visitDate: data.visitDate,
    address: data.address,
    houseNumber: data.houseNumber || '',
    latitude: data.latitude,
    longitude: data.longitude,
    categories: data.categories,
  };
  
  // Add image files
  if (data.images && data.images.length > 0) {
    data.images.forEach((image, index) => {
      if (image && image.uri) {
        const imageFile = {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.name || `image_${index}.jpg`
        };
        formData.append('images', imageFile);
      }
    });
  }
  
  // Add orderData as JSON string
  formData.append("orderData", JSON.stringify(orderData));
  
  return api.post(`/order/create`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};
export const apiGetOrderDetail = (id) => api.get(`/order/${id}`);
export const apiCancelOrder = (id) => api.post(`/order/cancel/${id}`);
export const apiGetUserPendingOrder = () => api.get(`/order/pendingOrder`);
export const apiGetOrderCategories = () => api.get(`/order/getOrderCategories`);
export const apiAcceptQuality = (orderId) => api.get(`/order/acceptQuality/${orderId}`);
export const apiRejectQuality = (orderId) => api.get(`/order/rejectQuality/${orderId}`);
export const apiAddComment = (orderId, data) => api.post(`/order/comment/${orderId}`, { ...data });

export const apiWorkerArrive = (orderId) => api.get(`/order/arrive/${orderId}`);
export const apiWorkerComplete = (orderId) => api.get(`/order/complete/${orderId}`);
export const apiWorkerReject = (orderId) => api.get(`/order/reject/${orderId}`);
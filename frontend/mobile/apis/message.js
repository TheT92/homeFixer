import api from './api';

// 获取用户消息列表
export const apiGetMessages = () => 
  api.get('/message/list');


// 获取未读消息数量
export const apiGetUnreadMessageCount = (isWorker) => 
  api.get('/message/unread/count', { params: { isWorker } });

// 标记消息为已读
export const apiMarkMessageAsRead = (messageId) => 
  api.post(`/message/read/${messageId}`);

// 标记所有消息为已读
export const apiMarkAllMessagesAsRead = (isWorker) => 
  api.post('/message/read/all', { isWorker });

import React, { createContext, useContext } from 'react';
import { message } from 'antd';

const MessageContext = createContext();

export const useMessage = () => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessage must be used within a MessageProvider');
  }
  return context;
};

export const MessageProvider = ({ children }) => {
  const [messageApi, contextHolder] = message.useMessage();

  const value = {
    success: messageApi.success,
    error: messageApi.error,
    warning: messageApi.warning,
    info: messageApi.info,
    loading: messageApi.loading,
  };

  return (
    <MessageContext.Provider value={value}>
      {contextHolder}
      {children}
    </MessageContext.Provider>
  );
}; 
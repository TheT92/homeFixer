import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App as AntApp } from 'antd'
import AppRouter from "./routers";
import { MessageProvider } from './contexts/MessageContext';
import { AuthProvider } from './contexts/AuthContext';

// 创建一个 QueryClient 实例
// 自动缓存从服务器获取的数据，避免重复请求相同的数据
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5分钟
      retry: 1,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AntApp>
        <MessageProvider>
          <AuthProvider>
            <AppRouter />
          </AuthProvider>
        </MessageProvider>
      </AntApp>
    </QueryClientProvider>
  </React.StrictMode>
)
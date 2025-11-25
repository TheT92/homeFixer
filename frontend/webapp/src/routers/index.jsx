import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from 'antd';
import PageHeader from '../components/page-header';
import Sidebar from '../components/side-bar';
import ProtectedRoute from '../components/ProtectedRoute';
import Dashboard from '../pages/dashboard';
import Login from '../pages/Login';
import Users from '../pages/users';
import UserDetail from '../pages/userDetail';
import Workers from '../pages/workers';
import WorkerDetail from '../pages/workerDetail';
import Orders from '../pages/orders';
import OrderDetail from '../pages/orderDetail';
import Categories from '../pages/categories';
import { AuthProvider } from '../contexts/AuthContext';

import '../styles/app.css'
import '../styles/layout.css'

const { Content } = Layout;

const MainLayout = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <Layout className='page-container'>
      <PageHeader></PageHeader>
      {!isLoginPage && <Sidebar />}
      <Layout className='page-content'>
        <Content style={{ padding: '24px' }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Navigate to="/dashboard" />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute>
                <Users />
              </ProtectedRoute>
            } />
            <Route path="/workers" element={
              <ProtectedRoute>
                <Workers />
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            } />
            <Route path="/categories" element={
              <ProtectedRoute>
                <Categories />
              </ProtectedRoute>
            } />
            <Route path="/user/:id" element={
              <ProtectedRoute>
                <UserDetail />
              </ProtectedRoute>
            } />
            <Route path="/order/:id" element={
              <ProtectedRoute>
                <OrderDetail />
              </ProtectedRoute>
            } />
            <Route path="/worker/:id" element={
              <ProtectedRoute>
                <WorkerDetail />
              </ProtectedRoute>
            } />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
};

const App = () => (
  <Router>
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  </Router>
);

export default App;

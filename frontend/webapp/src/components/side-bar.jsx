import React from 'react';
import { Layout, Menu } from 'antd';
import { UserOutlined, TeamOutlined, ShoppingCartOutlined, AppstoreOutlined, DashboardOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Sider } = Layout;

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Sider collapsible>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        onClick={({ key }) => navigate(key)}
        items={[
          { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
          { key: '/users', icon: <UserOutlined />, label: 'User Management' },
          { key: '/workers', icon: <TeamOutlined />, label: 'Worker Management' },
          { key: '/orders', icon: <ShoppingCartOutlined />, label: 'Order Management' },
          { key: '/categories', icon: <AppstoreOutlined />, label: 'Work Categories' },
        ]}
      />
    </Sider>
  );
};

export default Sidebar;

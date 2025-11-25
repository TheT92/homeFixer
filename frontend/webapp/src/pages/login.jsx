import {
  useMutation,
} from '@tanstack/react-query'
import { apiLogin } from '../apis/user';
import { Button, Checkbox, Form, Input, Card, Typography, Divider } from 'antd';
import { useMessage } from '../contexts/MessageContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import logo from '../assets/logo.png';

const { Title, Text } = Typography;

function Login() {
  const message = useMessage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  const handleChange = (e) => {
    const isChecked = e.target.checked;
    console.log('Checkbox changed to:', isChecked);
    setChecked(isChecked);
  };

  // Mutations
  const mutation = useMutation({
    mutationFn: apiLogin,
    onSuccess: (data) => {
      // 登录成功处理
      if (data.status === 200) {
        message.success('Login successful!');

        // 更新认证状态
        login(data.data); // 这里传入用户信息，如果有的话

        // 跳转到首页或仪表板
        navigate('/');
      } else {
        message.error(data.message || 'Login failed');
      }
    },
    onError: (error) => {
      message.error('Login failed: ' + (error.message || 'Unknown error'));
    },
  })

  const onLogin = (values) => {
    mutation.mutate(values);
  };

  const onFinishFailed = (errorInfo) => {
    console.log('Form validation failed:', errorInfo);
  };

  const toSignup = () => {
    navigate('/signup');
  }

  return (
    <div style={{
      background: '#f5f5f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: '400px',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          border: 'none'
        }}
        bodyStyle={{ padding: '32px' }}
      >
        {/* Logo and Title */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <img 
            src={logo} 
            alt="Home Fixer Logo" 
            style={{ 
              width: '64px', 
              height: '64px', 
              marginBottom: '16px' 
            }} 
          />
          <Title level={2} style={{ margin: 0, color: '#262626' }}>
            Home Fixer
          </Title>
          <Text type="secondary" style={{ fontSize: '20px' }}>
            Admin Panel
          </Text>
        </div>

        <Form
          name="login"
          layout="vertical"
          initialValues={{ remember: true }}
          onFinish={onLogin}
          onFinishFailed={onFinishFailed}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="email"
            rules={[{ required: true, message: 'Please input your email!' }]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Email"
              style={{ height: '40px', borderRadius: '6px' }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password 
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Password"
              style={{ height: '40px', borderRadius: '6px' }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: '16px' }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={mutation.isPending}
              disabled={mutation.isPending}
              style={{
                width: '100%',
                height: '40px',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '500'
              }}
            >
              {mutation.isPending ? 'Signing in...' : 'Sign In'}
            </Button>
          </Form.Item>
        </Form>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            © 2025 Home Fixer. All rights reserved.
          </Text>
        </div>
      </Card>
    </div>
  )
};

export default Login;
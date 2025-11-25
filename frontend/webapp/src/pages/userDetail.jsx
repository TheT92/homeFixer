import React, { useState, useEffect } from 'react';
import { Descriptions, Card, Spin, Alert, Tag, Row, Col, Statistic, Button } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  MailOutlined, 
  CalendarOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import { apiGetUserDetail } from '../apis/user';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 获取用户详情
  const fetchUserDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGetUserDetail(id);
      setUser(response.data || response);
    } catch (err) {
      console.error('Failed to fetch user detail:', err);
      setError(err.message || 'Failed to fetch user details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchUserDetail();
    }
  }, [id]);

  // 返回用户列表
  const handleBack = () => {
    navigate('/users');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading user details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
          action={
            <Button size="small" onClick={fetchUserDetail}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="User Not Found"
          description="The requested user could not be found."
          type="warning"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* 页面头部 */}
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={handleBack}
          style={{ marginRight: '16px' }}
        >
          Back to Users
        </Button>
        <h2 style={{ margin: 0 }}>User Details</h2>
      </div>

      {/* 用户统计信息 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="User ID"
              value={user.id}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Status"
              value={user.status || 'ACTIVE'}
              valueStyle={{ 
                color: user.status === 'DELETED' ? '#ff4d4f' : '#52c41a' 
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Email"
              value={user.email || 'N/A'}
              prefix={<MailOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Created"
              value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 用户详细信息 */}
      <Card title="Basic Information" style={{ marginBottom: '24px' }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="User ID" span={1}>
            {user.id}
          </Descriptions.Item>
          <Descriptions.Item label="Username" span={1}>
            {user.username || 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Email" span={1}>
            <MailOutlined style={{ marginRight: '8px' }} />
            {user.email || 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Full Name" span={1}>
            {user.fullName || 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Status" span={1}>
            <Tag color={user.status === 'DELETED' ? 'red' : 'green'}>
              {user.status || 'ACTIVE'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Created At" span={1}>
            <CalendarOutlined style={{ marginRight: '8px' }} />
            {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default UserDetail;

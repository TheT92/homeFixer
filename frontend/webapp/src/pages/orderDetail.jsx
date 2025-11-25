import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Descriptions,
  Tag,
  Button,
  Space,
  Divider,
  Spin,
  message,
  Statistic,
  Timeline,
  Rate,
  Modal
} from 'antd';
import {
  ArrowLeftOutlined,
  UserOutlined,
  ToolOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { apiGetOrderDetail } from '../apis/order';
import { apiGetCategories } from '../apis/category';
import dayjs from 'dayjs';

// 订单状态定义和映射
const ORDER_STATES = {
  '-1': { text: 'Cancelled', color: 'red', icon: <CloseCircleOutlined />, description: 'Order has been cancelled' },
  '0': { text: 'Created', color: 'blue', icon: <FileTextOutlined />, description: 'New order waiting for assignment' },
  '1': { text: 'Assigned', color: 'orange', icon: <ClockCircleOutlined />, description: 'Order assigned to worker' },
  '2': { text: 'Rejected', color: 'volcano', icon: <CloseCircleOutlined />, description: 'Order has been rejected' },
  '3': { text: 'Arrived', color: 'cyan', icon: <ClockCircleOutlined />, description: 'Worker has arrived at location' },
  '4': { text: 'Worker Completed', color: 'geekblue', icon: <CheckCircleOutlined />, description: 'Work completed by worker' },
  '5': { text: 'User Accepted', color: 'purple', icon: <CheckCircleOutlined />, description: 'User has accepted the work' },
  '6': { text: 'Controversial', color: 'magenta', icon: <ExclamationCircleOutlined />, description: 'Order has disputes' },
  '100': { text: 'Finished', color: 'green', icon: <CheckCircleOutlined />, description: 'Order fully completed' }
};

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // 获取所有类别信息
  const fetchCategories = async () => {
    try {
      const response = await apiGetCategories(1, 1000); // 获取所有类别
      if (response.status === 200 && response.data) {
        setCategories(response.data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  // 根据类别ID获取类别名称
  const getCategoryNames = (categoryIds) => {
    if (!categoryIds || !Array.isArray(categories)) return [];

    // 如果categoryIds是字符串，先分割
    const ids = typeof categoryIds === 'string'
      ? categoryIds.split(',').map(id => id.trim())
      : categoryIds;

    return ids.map(id => {
      const category = categories.find(cat => cat.id.toString() === id.toString());
      return category ? category.name : id;
    }).filter(name => name);
  };

  useEffect(() => {
    fetchCategories(); // 获取类别信息
    fetchOrderDetail(); // 获取订单详情
  }, [id]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const response = await apiGetOrderDetail(id);
      if (response.status === 200 && response.data) {
        setOrder(response.data);
      }
    } catch (error) {
      message.error('Failed to get order details: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (state) => {
    return ORDER_STATES[state] || { text: 'Unknown', color: 'default', icon: <FileTextOutlined />, description: 'Unknown status' };
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return '-';
    return dayjs(dateTime).format('YYYY-MM-DD HH:mm:ss');
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return dayjs(date).format('YYYY-MM-DD');
  };


  const getStatusTimeline = (state) => {
    const timeline = [];

    // Add all possible states
    const allStates = [
      { key: 0, text: 'Created' },
      { key: 1, text: 'Assigned' },
      { key: 3, text: 'Arrived' },
      { key: 4, text: 'Worker Completed' },
      { key: 5, text: 'User Accepted' },
      { key: 100, text: 'Finished' }
    ];

    allStates.forEach((stateInfo, index) => {
      let color = 'gray';
      let dot = null;

      if (stateInfo.key === state) {
        color = 'blue';
        dot = getStatusInfo(state).icon;
      } else if (stateInfo.key < state && state > 0) {
        color = 'green';
        dot = <CheckCircleOutlined />;
      }

      timeline.push({
        color,
        dot,
        children: (
          <div>
            <div style={{ fontWeight: stateInfo.key === state ? 'bold' : 'normal' }}>
              {stateInfo.text}
            </div>
            {stateInfo.key === state && (
              <div style={{ fontSize: '12px', color: '#666' }}>
                {getStatusInfo(state).description}
              </div>
            )}
          </div>
        )
      });
    });

    // Add cancelled state if applicable
    if (state === -1) {
      timeline.push({
        color: 'red',
        dot: <CloseCircleOutlined />,
        children: (
          <div>
            <div style={{ fontWeight: 'bold' }}>Cancelled</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              Order has been cancelled
            </div>
          </div>
        )
      });
    }

    // Add rejected state if applicable
    if (state === 2) {
      timeline.push({
        color: 'red',
        dot: <CloseCircleOutlined />,
        children: (
          <div>
            <div style={{ fontWeight: 'bold' }}>Rejected</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              Order has been rejected
            </div>
          </div>
        )
      });
    }

    return timeline;
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading order details...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>Order not found</div>
        <Button type="primary" onClick={() => navigate('/orders')} style={{ marginTop: '16px' }}>
          Back to Orders
        </Button>
      </div>
    );
  }

  const statusInfo = getStatusInfo(order.state);

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <Card style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/orders')}
                type="text"
              >
                Back to Orders
              </Button>
              <Divider type="vertical" />
              <h2 style={{ margin: 0 }}>Order #{order.id}</h2>
            </Space>
          </Col>
          <Col>
            <Tag color={statusInfo.color} icon={statusInfo.icon} size="large">
              {statusInfo.text}
            </Tag>
          </Col>
        </Row>
      </Card>

      <Row gutter={24}>
        {/* Left Column - Order Details */}
        <Col span={16}>
          {/* Basic Information */}
          <Card title="Order Information" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Order ID</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1890ff' }}>#{order.id}</div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>UUID</div>
                <div style={{ fontSize: '14px', fontFamily: 'monospace' }}>{order.uuid || '-'}</div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Title</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{order.title || '-'}</div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Description</div>
                <div style={{ fontSize: '14px', lineHeight: '1.6' }}>{order.description || '-'}</div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Categories</div>
                <div>
                  {order.categories ? (
                    <Space>
                      {getCategoryNames(order.categories).map(cat => (
                        <Tag key={cat} color="blue" style={{ margin: '2px' }}>{cat}</Tag>
                      ))}
                    </Space>
                  ) : '-'}
                </div>
              </div>
            </div>
          </Card>
          {
            order.images && order.images.length > 0 ? (
              <Card title="Order Images" style={{ marginBottom: '24px' }}>
                {
                  order.images.map((v, i) => {
                    return (
                      <a key={i} href={`http://localhost:8080${v}`} target='_blank'>
                        <img style={{ width: '100px', height: '100px', cursor: 'pointer', border: '1px solid #ccc', borderRadius: 4, marginRight: 10 }} src={`http://localhost:8080${v}`} />
                      </a>
                    )
                  })
                }
              </Card>
            ) : null
          }
          {
            order.comment && order.rating ? (
              <Card title="User Feedback" style={{ marginBottom: '24px' }}>
                <Rate disabled defaultValue={order.rating} />
                <p>{order.comment}</p>
              </Card>
            ) : null
          }

          {/* User and Worker Information */}
          <Card title="User & Worker Information" style={{ marginBottom: '24px' }}>
            <Row gutter={24}>
              <Col span={12}>
                <Card size="small" title={<><UserOutlined /> User</>}>
                  <Descriptions column={1} size="small">
                    <Descriptions.Item label="Name">
                      {order.userFullName || `${order.userFirstName} ${order.userLastName}` || 'Unknown User'}
                    </Descriptions.Item>
                    <Descriptions.Item label="User ID">
                      {order.userId || '-'}
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small" title={<><ToolOutlined /> Worker</>}>
                  <Descriptions column={1} size="small">
                    <Descriptions.Item label="Name">
                      {order.workerFullName || `${order.workerFirstName} ${order.workerLastName}` || 'Unassigned'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Worker ID">
                      {order.workerId || '-'}
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
            </Row>
          </Card>

          {/* Location Information */}
          <Card title="Location Information" style={{ marginBottom: '24px' }}>
            <Descriptions column={2} bordered>
              <Descriptions.Item label="Address" span={2}>
                <Space>
                  <EnvironmentOutlined />
                  {order.address || '-'}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="House Number">
                {order.houseNumber || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Coordinates">
                {order.latitude && order.longitude ? (
                  `${order.latitude}, ${order.longitude}`
                ) : '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Right Column - Status and Timeline */}
        <Col span={8}>
          {/* Status Statistics */}
          <Card title="Status Information" style={{ marginBottom: '24px' }}>
            <Statistic
              title="Current Status"
              value={statusInfo.text}
              prefix={statusInfo.icon}
              valueStyle={{ color: statusInfo.color }}
            />
            <div style={{ marginTop: '16px', fontSize: '14px', color: '#666' }}>
              {statusInfo.description}
            </div>
          </Card>

          {/* Timestamps */}
          <Card title="Timestamps" style={{ marginBottom: '24px' }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Visit Date">
                <Space>
                  <CalendarOutlined />
                  {formatDate(order.visitDate)}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Create Time">
                <Space>
                  <ClockCircleOutlined />
                  {formatDateTime(order.createTime)}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Complete Time">
                <Space>
                  <CheckCircleOutlined />
                  {formatDateTime(order.completeTime)}
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Status Timeline */}
          <Card title="Status Timeline">
            <Timeline items={getStatusTimeline(order.state)} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default OrderDetail;

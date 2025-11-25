import React, { useState, useEffect } from 'react';
import { Descriptions, Card, Spin, Alert, Tag, Row, Col, Statistic, Button, Modal, message, Progress } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  MailOutlined, 
  PhoneOutlined, 
  CalendarOutlined,
  StarOutlined,
  BlockOutlined,
  UnlockOutlined,
  ArrowLeftOutlined,
  ToolOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { apiGetWorkerDetail, apiBlockWorker, apiUnblockWorker } from '../apis/worker';
import { apiGetCategories } from '../apis/category';

const WorkerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [blockModalVisible, setBlockModalVisible] = useState(false);
  const [blockLoading, setBlockLoading] = useState(false);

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

  // 获取工人详情
  const fetchWorkerDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiGetWorkerDetail(id);
      setWorker(response.data || response);
    } catch (err) {
      console.error('Failed to fetch worker detail:', err);
      setError(err.message || 'Failed to fetch worker details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCategories(); // 获取类别信息
      fetchWorkerDetail(); // 获取工人详情
    }
  }, [id]);

  // 处理工人封禁
  const handleBlockWorker = async () => {
    try {
      setBlockLoading(true);
      // 这里可以添加封禁时间的输入，暂时使用7天
      const blockUntil = new Date();
      blockUntil.setDate(blockUntil.getDate() + 7);
      
      await apiBlockWorker(id, blockUntil.toISOString());
      message.success('Worker blocked successfully');
      setBlockModalVisible(false);
      fetchWorkerDetail(); // 刷新工人信息
    } catch (err) {
      console.error('Failed to block worker:', err);
      message.error(err.message || 'Failed to block worker');
    } finally {
      setBlockLoading(false);
    }
  };

  // 处理工人解封
  const handleUnblockWorker = async () => {
    try {
      await apiUnblockWorker(id);
      message.success('Worker unblocked successfully');
      fetchWorkerDetail(); // 刷新工人信息
    } catch (err) {
      console.error('Failed to unblock worker:', err);
      message.error(err.message || 'Failed to unblock worker');
    }
  };

  // 返回工人列表
  const handleBack = () => {
    navigate('/workers');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading worker details...</div>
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
            <Button size="small" onClick={fetchWorkerDetail}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (!worker) {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="Worker Not Found"
          description="The requested worker could not be found."
          type="warning"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* 页面头部 */}
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={handleBack}
            style={{ marginRight: '16px' }}
          >
            Back to Workers
          </Button>
          <h2 style={{ margin: 0 }}>Worker Details</h2>
        </div>
        
        {/* 操作按钮 */}
        <div>
          {worker.status === 'BLOCKED' ? (
            <Button 
              type="primary" 
              icon={<UnlockOutlined />}
              onClick={handleUnblockWorker}
            >
              Unblock Worker
            </Button>
          ) : (
            <Button 
              danger 
              icon={<BlockOutlined />}
              onClick={() => setBlockModalVisible(true)}
            >
              Block Worker
            </Button>
          )}
        </div>
      </div>

      {/* 工人统计信息 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Worker ID"
              value={worker.id}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Status"
              value={worker.status || 'ACTIVE'}
              valueStyle={{ 
                color: worker.status === 'BLOCKED' ? '#ff4d4f' : '#52c41a' 
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Email"
              value={worker.email || 'N/A'}
              prefix={<MailOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Joined"
              value={worker.joinedAt ? new Date(worker.joinedAt).toLocaleDateString() : 'N/A'}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 工人详细信息 */}
      <Card title="Basic Information" style={{ marginBottom: '24px' }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Worker ID" span={1}>
            {worker.id}
          </Descriptions.Item>
          <Descriptions.Item label="Username" span={1}>
            {worker.username || 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Email" span={1}>
            <MailOutlined style={{ marginRight: '8px' }} />
            {worker.email || 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Full Name" span={1}>
            {worker.fullName || 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Status" span={1}>
            <Tag color={worker.status === 'BLOCKED' ? 'red' : 'green'}>
              {worker.status || 'ACTIVE'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Address" span={2}>
            {worker.address && worker.houseNumber 
              ? `${worker.address} ${worker.houseNumber}`
              : worker.address || 'No address provided'
            }
          </Descriptions.Item>
          <Descriptions.Item label="Skills" span={2}>
            {(() => {
              const categoryNames = getCategoryNames(worker.categories);
              if (categoryNames.length > 0) {
                return categoryNames.map(name => (
                  <Tag key={name} color="blue" style={{ marginBottom: '4px' }}>
                    {name}
                  </Tag>
                ));
              }
              return 'No skills specified';
            })()}
          </Descriptions.Item>
          <Descriptions.Item label="Joined At" span={1}>
            <CalendarOutlined style={{ marginRight: '8px' }} />
            {worker.joinedAt ? new Date(worker.joinedAt).toLocaleDateString() : 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Location" span={1}>
            {worker.latitude && worker.longitude 
              ? `${worker.latitude}, ${worker.longitude}`
              : 'No location data'
            }
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 封禁工人确认弹窗 */}
      <Modal
        title="Block Worker"
        open={blockModalVisible}
        onOk={handleBlockWorker}
        onCancel={() => setBlockModalVisible(false)}
        confirmLoading={blockLoading}
        okText="Block Worker"
        cancelText="Cancel"
        okButtonProps={{ danger: true }}
      >
        <p>Are you sure you want to block this worker? They will not be able to accept new orders.</p>
        <p><strong>Worker:</strong> {worker.username || worker.name || worker.email}</p>
        <p><strong>Skills:</strong> {getCategoryNames(worker.categories).join(', ') || 'None'}</p>
      </Modal>
    </div>
  );
};

export default WorkerDetail;

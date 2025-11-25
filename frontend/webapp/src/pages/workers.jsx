import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Modal,
  DatePicker,
  message,
  Tag,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic
} from 'antd';
import {
  SearchOutlined,
  BlockOutlined,
  UnlockOutlined,
  UserOutlined,
  EyeOutlined,
  ReloadOutlined,
  ToolOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { apiGetWorkers, apiSearchWorkers, apiBlockWorker, apiUnblockWorker } from '../apis/worker';
import { apiGetCategories } from '../apis/category';
import dayjs from 'dayjs';

const { Search } = Input;

const Workers = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total, range) => `Items ${range[0]}-${range[1]} of ${total}`,
  });
  const [searchKeyword, setSearchKeyword] = useState('');
  const [blockModalVisible, setBlockModalVisible] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [blockUntil, setBlockUntil] = useState(null);
  const [blockLoading, setBlockLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    blocked: 0
  });

  const navigate = useNavigate();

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

  // 获取工人列表
  const fetchData = async (page = 1, size = 10, keyword = '') => {
    setLoading(true);
    try {
      const response = keyword
        ? await apiSearchWorkers(keyword, page, size)
        : await apiGetWorkers(page, size);
      
      if (response.status === 200 && response.data) {
        const { data, total, page } = response.data;
        setData(data);
        setPagination(prev => ({
          ...prev,
          total: total,
          current: page,
          totalPages: Math.ceil(total / size)
        }));

        // 更新统计信息
        updateStats(data);
      }
    } catch (error) {
      message.error('Failed to get worker list: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 更新统计信息
  const updateStats = (workers) => {
    const total = workers.length;
    const active = workers.filter(worker => !worker.isBlocked).length;
    const blocked = workers.filter(worker => worker.isBlocked).length;
    setStats({ total, active, blocked });
  };

  // 处理分页变化
  const handleTableChange = (paginationInfo) => {
    const { current, pageSize } = paginationInfo;
    fetchData(current, pageSize, searchKeyword);
  };

  // 处理搜索
  const handleSearch = (value) => {
    setSearchKeyword(value);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchData(1, pagination.pageSize, value);
  };

  // 显示block弹框
  const showBlockModal = (worker) => {
    setSelectedWorker(worker);
    setBlockUntil(null);
    setBlockModalVisible(true);
  };

  // 确认block工人
  const handleBlockWorker = async () => {
    if (!blockUntil) {
      message.warning('Please select block end time');
      return;
    }

    setBlockLoading(true);
    try {
      const response = await apiBlockWorker(selectedWorker.id, blockUntil.toISOString());
      if (response.status === 200) {
        message.success('Worker has been blocked');
        setBlockModalVisible(false);
        // 刷新工人列表
        fetchData(pagination.current, pagination.pageSize, searchKeyword);
      }
    } catch (error) {
      message.error('Failed to block worker: ' + error.message);
    } finally {
      setBlockLoading(false);
    }
  };

  // 取消block工人
  const handleUnblockWorker = async (workerId) => {
    try {
      const response = await apiUnblockWorker(workerId);
      if (response.status === 200) {
        message.success('Worker has been unblocked');
        // 刷新工人列表
        fetchData(pagination.current, pagination.pageSize, searchKeyword);
      }
    } catch (error) {
      message.error('Failed to unblock worker: ' + error.message);
    }
  };

  // 查看工人详情
  const viewWorkerDetails = (workerId) => {
    navigate(`/worker/${workerId}`);
  };

  // 刷新数据
  const refreshData = () => {
    fetchData(pagination.current, pagination.pageSize, searchKeyword);
  };

  useEffect(() => {
    fetchCategories(); // 获取类别信息
    fetchData(); // 获取工人列表
  }, []);

  const columns = [
    {
      title: 'Worker ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: 'Name',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text, record) => (
        <Space>
          <ToolOutlined />
          {`${record.firstName} ${record.lastName}`}
        </Space>
      )
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 200
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      width: 150,
      render: (address, record) => {
        if (address && record.houseNumber) {
          return `${address} ${record.houseNumber}`;
        }
        return address || '-';
      }
    },
    {
      title: 'Skills',
      key: 'skills',
      width: 200,
      render: (_, record) => {
        const categoryNames = getCategoryNames(record.categories);
        if (categoryNames.length > 0) {
          return categoryNames.map(name => (
            <Tag key={name} color="blue">{name}</Tag>
          ));
        }
        return '-';
      }
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_, record) => {
        if (record.isBlocked) {
          const blockUntil = dayjs(record.blockUntil);
          const isExpired = blockUntil.isBefore(dayjs());
          
          return (
            <Tag color={isExpired ? 'orange' : 'red'}>
              {isExpired ? 'Block Expired' : 'Blocked'}
            </Tag>
          );
        }
        return <Tag color="green">Active</Tag>;
      }
    },
    {
      title: 'Block Until',
      key: 'blockUntil',
      width: 150,
      render: (_, record) => {
        if (record.isBlocked && record.blockUntil) {
          return dayjs(record.blockUntil).format('YYYY-MM-DD HH:mm:ss');
        }
        return '-';
      }
    },
    {
      title: 'Action',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => viewWorkerDetails(record.id)}
          >
            View
          </Button>
          
          {record.isBlocked ? (
            <Popconfirm
              title="Confirm unblock this worker?"
              onConfirm={() => handleUnblockWorker(record.id)}
              okText="Confirm"
              cancelText="Cancel"
            >
              <Button
                type="default"
                size="small"
                icon={<UnlockOutlined />}
                danger
              >
                Unblock
              </Button>
            </Popconfirm>
          ) : (
            <Button
              type="default"
              size="small"
              icon={<BlockOutlined />}
              onClick={() => showBlockModal(record)}
            >
              Block
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Workers"
              value={stats.total}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Active Workers"
              value={stats.active}
              valueStyle={{ color: '#3f8600' }}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Blocked Workers"
              value={stats.blocked}
              valueStyle={{ color: '#cf1322' }}
              prefix={<BlockOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 搜索和操作栏 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Search
              placeholder="Search by worker name, email, skills..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              onSearch={handleSearch}
              style={{ maxWidth: '400px' }}
            />
          </Col>
          <Col>
            <Button
              icon={<ReloadOutlined />}
              onClick={refreshData}
              loading={loading}
            >
              Refresh
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 工人表格 */}
      <Card>
        <Table
          rowKey="id"
          dataSource={data}
          columns={columns}
          pagination={pagination}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Block工人弹框 */}
      <Modal
        title="Block Worker"
        open={blockModalVisible}
        onOk={handleBlockWorker}
        onCancel={() => setBlockModalVisible(false)}
        confirmLoading={blockLoading}
        okText="Confirm Block"
        cancelText="Cancel"
      >
        <div style={{ marginBottom: '16px' }}>
          <p>Worker: <strong>{`${selectedWorker?.firstName} ${selectedWorker?.lastName}`}</strong></p>
          <p>Email: <strong>{selectedWorker?.email}</strong></p>
          <p>Skills: <strong>{getCategoryNames(selectedWorker?.categories).join(', ') || 'None'}</strong></p>
        </div>
        <div>
          <p>Select block end time:</p>
          <DatePicker
            showTime={{ format: 'HH:mm:ss' }}
            format="YYYY-MM-DD HH:mm:ss"
            placeholder="Select date and time"
            value={blockUntil}
            onChange={setBlockUntil}
            style={{ width: '100%' }}
            disabledDate={(current) => current && current < dayjs().startOf('day')}
            disabledTime={() => ({
              disabledHours: () => [],
              disabledMinutes: () => [],
              disabledSeconds: () => [],
            })}
          />
        </div>
      </Modal>
    </div>
  );
};

export default Workers;

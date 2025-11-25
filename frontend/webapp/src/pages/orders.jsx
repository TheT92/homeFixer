import React, { useEffect, useState } from 'react';
import {
  Table,
  Tag,
  Button,
  Input,
  Space,
  Card,
  Row,
  Col,
  Statistic,
  Tabs,
  message,
  Tooltip
} from 'antd';
import {
  SearchOutlined,
  EyeOutlined,
  ReloadOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  ToolOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { apiGetOrders, apiSearchOrders, apiGetOrdersByState } from '../apis/order';
import { apiGetCategories } from '../apis/category';
import dayjs from 'dayjs';

const { Search } = Input;
const { TabPane } = Tabs;

// 订单状态定义和映射
const ORDER_STATES = {
  '-1': { text: 'Cancelled', color: 'red', icon: <CloseCircleOutlined /> },
  '0': { text: 'Created', color: 'blue', icon: <FileTextOutlined /> },
  '1': { text: 'Assigned', color: 'orange', icon: <ClockCircleOutlined /> },
  '2': { text: 'Rejected', color: 'volcano', icon: <CloseCircleOutlined /> },
  '3': { text: 'Arrived', color: 'cyan', icon: <ClockCircleOutlined /> },
  '4': { text: 'Worker Completed', color: 'geekblue', icon: <CheckCircleOutlined /> },
  '5': { text: 'User Accepted', color: 'purple', icon: <CheckCircleOutlined /> },
  '6': { text: 'Controversial', color: 'magenta', icon: <ExclamationCircleOutlined /> },
  '100': { text: 'Finished', color: 'green', icon: <CheckCircleOutlined /> }
};

const Orders = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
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
  const [stats, setStats] = useState({
    total: 0,
    created: 0,
    assigned: 0,
    completed: 0,
    cancelled: 0
  });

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

  // 获取订单列表
  const fetchOrders = async (page = 1, size = 10, keyword = '', state = null) => {
    setLoading(true);
    try {
      let response;
      if (keyword) {
        response = await apiSearchOrders(keyword, page, size);
      } else if (state && state !== 'all') {
        response = await apiGetOrdersByState(state, page, size);
      } else {
        response = await apiGetOrders(page, size);
      }
      
      if (response.status === 200 && response.data) {
        const { data, total, page: currentPage } = response.data;
        setData(data);
        setPagination(prev => ({
          ...prev,
          total: total,
          current: currentPage,
          totalPages: Math.ceil(total / size)
        }));
        
        // 更新统计信息
        updateStats(data);
      }
    } catch (error) {
      message.error('Failed to get order list: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 更新统计信息
  const updateStats = (orders) => {
    const total = orders.length;
    const created = orders.filter(order => order.state === 0).length;
    const assigned = orders.filter(order => [1, 3].includes(order.state)).length;
    const completed = orders.filter(order => [4, 5, 100].includes(order.state)).length;
    const cancelled = orders.filter(order => order.state === -1).length;
    
    setStats({ total, created, assigned, completed, cancelled });
  };

  // 处理分页变化
  const handleTableChange = (paginationInfo) => {
    const { current, pageSize } = paginationInfo;
    fetchOrders(current, pageSize, searchKeyword, activeTab);
  };

  // 处理搜索
  const handleSearch = (value) => {
    setSearchKeyword(value);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchOrders(1, pagination.pageSize, value, activeTab);
  };

  // 处理tab切换
  const handleTabChange = (key) => {
    setActiveTab(key);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchOrders(1, pagination.pageSize, searchKeyword, key);
  };

  // 查看订单详情
  const viewOrderDetails = (orderId) => {
    navigate(`/order/${orderId}`);
  };

  // 刷新数据
  const refreshData = () => {
    fetchOrders(pagination.current, pagination.pageSize, searchKeyword, activeTab);
  };

  useEffect(() => {
    fetchCategories(); // 获取类别信息
    fetchOrders(); // 获取订单列表
  }, []);

  const columns = [
    {
      title: 'Order ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: (id) => `#${id}`
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      ellipsis: true
    },
    {
      title: 'User',
      key: 'user',
      width: 150,
      render: (_, record) => (
        <Space>
          <UserOutlined />
          {record.userFullName || `${record.userFirstName} ${record.userLastName}` || 'Unknown User'}
        </Space>
      )
    },
    {
      title: 'Worker',
      key: 'worker',
      width: 150,
      render: (_, record) => {
        if (record.workerId && record.workerFullName) {
          return (
            <Space>
              <ToolOutlined />
              {record.workerFullName}
            </Space>
          );
        }
        return <Tag color="default">Unassigned</Tag>;
      }
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_, record) => {
        const stateInfo = ORDER_STATES[record.state];
        if (stateInfo) {
          return (
            <Tag color={stateInfo.color} icon={stateInfo.icon}>
              {stateInfo.text}
            </Tag>
          );
        }
        return <Tag color="default">Unknown</Tag>;
      }
    },
    {
      title: 'Visit Date',
      dataIndex: 'visitDate',
      key: 'visitDate',
      width: 120,
      render: (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    {
      title: 'Create Time',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
      render: (time) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
    },
    {
      title: 'Categories',
      key: 'categories',
      width: 150,
      render: (_, record) => {
        if (record.categories && record.categories.length > 0) {
          const categoryNames = getCategoryNames(record.categories);
          if (categoryNames.length > 0) {
            return categoryNames.map(name => (
              <Tag key={name} color="blue" size="small">{name}</Tag>
            ));
          }
        }
        return '-';
      }
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => viewOrderDetails(record.id)}
        >
          View
        </Button>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'all',
      label: (
        <span>
          <FileTextOutlined />
          All Orders
        </span>
      ),
    },
    {
      key: '0',
      label: (
        <span>
          <FileTextOutlined />
          Created
        </span>
      ),
    },
    {
      key: '1',
      label: (
        <span>
          <ClockCircleOutlined />
          Assigned
        </span>
      ),
    },
    {
      key: '3',
      label: (
        <span>
          <ClockCircleOutlined />
          Arrived
        </span>
      ),
    },
    {
      key: '4',
      label: (
        <span>
          <CheckCircleOutlined />
          Worker Completed
        </span>
      ),
    },
    {
      key: '5',
      label: (
        <span>
          <CheckCircleOutlined />
          User Accepted
        </span>
      ),
    },
    {
      key: '100',
      label: (
        <span>
          <CheckCircleOutlined />
          Finished
        </span>
      ),
    },
    {
      key: '-1',
      label: (
        <span>
          <CloseCircleOutlined />
          Cancelled
        </span>
      ),
    },
    {
      key: '2',
      label: (
        <span>
          <CloseCircleOutlined />
          Rejected
        </span>
      ),
    },
    {
      key: '6',
      label: (
        <span>
          <ExclamationCircleOutlined />
          Controversial
        </span>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* 统计卡片 */}
      {/* <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={4}>
          <Card>
            <Statistic
              title="Total Orders"
              value={stats.total}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="Created"
              value={stats.created}
              valueStyle={{ color: '#1890ff' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic
              title="In Progress"
              value={stats.assigned}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row> */}

      {/* 搜索和操作栏 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Search
              placeholder="Search by order title, user name, worker name..."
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

      {/* 订单状态Tabs */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          type="card"
          items={tabItems}
          style={{ marginBottom: '16px' }}
        />
        
        {/* 订单表格 */}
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
    </div>
  );
};

export default Orders;

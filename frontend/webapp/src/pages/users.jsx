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
  ReloadOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { apiGetUsers, apiSearchUsers } from '../apis/user';
import dayjs from 'dayjs';

const { Search } = Input;

const Users = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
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
  const [selectedUser, setSelectedUser] = useState(null);
  const [blockUntil, setBlockUntil] = useState(null);
  const [blockLoading, setBlockLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    blocked: 0
  });

  const navigate = useNavigate();

  // 获取用户列表
  const fetchData = async (page = 1, size = 10, keyword = '') => {
    setLoading(true);
    try {
      const response = keyword
        ? await apiSearchUsers(keyword, page, size)
        : await apiGetUsers(page, size);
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
      message.error('Failed to get user list: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 更新统计信息
  const updateStats = (users) => {
    const total = users.length;
    const active = users.filter(user => !user.isBlock).length;
    const blocked = users.filter(user => user.isBlock).length;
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
  const showBlockModal = (user) => {
    setSelectedUser(user);
    setBlockUntil(null);
    setBlockModalVisible(true);
  };

  // 查看用户详情
  const viewUserDetails = (userId) => {
    navigate(`/user/${userId}`);
  };

  // 刷新数据
  const refreshData = () => {
    fetchData(pagination.current, pagination.pageSize, searchKeyword);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    {
      title: 'User ID',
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
          <UserOutlined />
          {text || `${record.firstName} ${record.lastName}`}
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
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_, record) => {
        if (record.isBlock) {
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
      title: 'Action',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => viewUserDetails(record.id)}
          >
            View
          </Button>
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
              title="Total Users"
              value={stats.total}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Active Users"
              value={stats.active}
              valueStyle={{ color: '#3f8600' }}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 搜索和操作栏 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Search
              placeholder="Search by username, email..."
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

      {/* 用户表格 */}
      <Card>
        <Table
          rowKey="id"
          dataSource={data}
          columns={columns}
          pagination={pagination}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  );
};

export default Users;

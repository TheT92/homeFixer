import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Row,
  Col,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
  Statistic
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { apiGetCategories, apiSearchCategories, apiCreateCategory, apiDeleteCategory } from '../apis/category';

const { Search } = Input;

const Categories = () => {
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
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  // 获取分类列表
  const fetchCategories = async (page = 1, size = 10, keyword = '') => {
    setLoading(true);
    try {
      let response;
      if (keyword) {
        response = await apiSearchCategories(keyword, page, size);
      } else {
        response = await apiGetCategories(page, size);
      }
      
      if (response.status === 200 && response.data) {
        const { data, total, page: currentPage } = response.data;
        setData(data);
        setPagination(prev => ({
          ...prev,
          total: total,
          current: currentPage
        }));
      }
    } catch (error) {
      message.error('Failed to get categories: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 处理分页变化
  const handleTableChange = (paginationInfo) => {
    const { current, pageSize } = paginationInfo;
    fetchCategories(current, pageSize, searchKeyword);
  };

  // 处理搜索
  const handleSearch = (value) => {
    setSearchKeyword(value);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchCategories(1, pagination.pageSize, value);
  };

  // 显示创建模态框
  const showCreateModal = () => {
    setIsModalVisible(true);
    form.resetFields();
  };

  // 处理创建分类
  const handleCreate = async (values) => {
    try {
      const response = await apiCreateCategory(values.name);
      if (response.status === 200) {
        message.success('Category created successfully');
        setIsModalVisible(false);
        form.resetFields();
        fetchCategories(pagination.current, pagination.pageSize, searchKeyword);
      }
    } catch (error) {
      message.error('Failed to create category: ' + error.message);
    }
  };

  // 处理删除分类
  const handleDelete = async (id) => {
    try {
      const response = await apiDeleteCategory(id);
      if (response.status === 200) {
        message.success('Category deleted successfully');
        fetchCategories(pagination.current, pagination.pageSize, searchKeyword);
      }
    } catch (error) {
      message.error('Failed to delete category: ' + error.message);
    }
  };

  // 刷新数据
  const refreshData = () => {
    fetchCategories(pagination.current, pagination.pageSize, searchKeyword);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const columns = [
    {
      title: 'Category ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      render: (id) => `#${id}`
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (name) => (
        <Tag color="blue" style={{ fontSize: '14px', padding: '4px 8px' }}>
          {name}
        </Tag>
      )
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_, record) => (
        <Tag color={record.delFlag ? 'red' : 'green'}>
          {record.delFlag ? 'Deleted' : 'Active'}
        </Tag>
      )
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Are you sure you want to delete this category?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okType="danger"
          >
            <Button
              type="primary"
              danger
              size="small"
              icon={<DeleteOutlined />}
              disabled={record.delFlag}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>

      {/* 搜索和操作栏 */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Search
              placeholder="Search by category name..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              onSearch={handleSearch}
              style={{ maxWidth: '400px' }}
            />
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={showCreateModal}
              >
                Add Category
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={refreshData}
                loading={loading}
              >
                Refresh
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 分类表格 */}
      <Card>
        <Table
          rowKey="id"
          dataSource={data}
          columns={columns}
          pagination={pagination}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 800 }}
        />
      </Card>

      {/* 创建分类模态框 */}
      <Modal
        title="Create New Category"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
        >
          <Form.Item
            name="name"
            label="Category Name"
            rules={[
              { required: true, message: 'Please enter category name' },
              { min: 2, message: 'Category name must be at least 2 characters' },
              { max: 50, message: 'Category name cannot exceed 50 characters' }
            ]}
          >
            <Input placeholder="Enter category name" />
          </Form.Item>
          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                Create
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Categories;

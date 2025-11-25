import React, { useEffect, useRef, useState } from 'react';
import { Card, Col, Row, Statistic } from 'antd';
import {
  UserOutlined,
  ToolOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import * as echarts from 'echarts';
import { apiGetDashboardData } from '../apis/user';

const Dashboard = () => {
  const [statisticData, setStatisticData] = useState({});
  const [dailyOrderCreationData, setDailyOrderCreationData] = useState([]);
  const [dailyOrderCompletionData, setDailyOrderCompletionData] = useState([]);
  // 图表引用
  // Chart references
  const orderCreationChartRef = useRef(null);
  const orderCompletionChartRef = useRef(null);

  const fetchData = () => {
    apiGetDashboardData().then(res => {
      console.log(res.data, 'Dashboard data fetched')
      if(res.data) {
        setStatisticData(res.data);
        // 设置图表数据
        // Set chart data
        if(res.data.dailyOrderCreation) {
          setDailyOrderCreationData(res.data.dailyOrderCreation);
        }
        if(res.data.dailyOrderCompletion) {
          setDailyOrderCompletionData(res.data.dailyOrderCompletion);
        }
      }
    }).catch(err => {
      console.error('Error fetching dashboard data:', err);
    })
  }

  useEffect(() => {
    fetchData();
  }, [])
  // 初始化订单创建柱状图
  // Initialize order creation bar chart
  useEffect(() => {
    if (orderCreationChartRef.current && dailyOrderCreationData.length > 0) {
      const chart = echarts.init(orderCreationChartRef.current);

      const option = {
        title: {
          text: 'Daily Order Creation (Last 30 Days)',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dailyOrderCreationData.map(item => item.date),
          axisLabel: {
            rotate: 45,
            fontSize: 10
          }
        },
        yAxis: {
          type: 'value',
          name: 'Orders'
        },
        series: [
          {
            name: 'Orders Created',
            type: 'bar',
            data: dailyOrderCreationData.map(item => item.count),
            itemStyle: {
              color: '#1890ff'
            },
            emphasis: {
              itemStyle: {
                color: '#40a9ff'
              }
            }
          }
        ]
      };

      chart.setOption(option);

      // 响应式处理
      // Responsive handling
      const handleResize = () => chart.resize();
      window.addEventListener('resize', handleResize);

      return () => {
        chart.dispose();
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [dailyOrderCreationData]);

  // 初始化订单完成折线图
  // Initialize order completion line chart
  useEffect(() => {
    if (orderCompletionChartRef.current && dailyOrderCompletionData.length > 0) {
      const chart = echarts.init(orderCompletionChartRef.current);

      const option = {
        title: {
          text: 'Daily Order Completion (Last 30 Days)',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dailyOrderCompletionData.map(item => item.date),
          axisLabel: {
            rotate: 45,
            fontSize: 10
          }
        },
        yAxis: {
          type: 'value',
          name: 'Orders'
        },
        series: [
          {
            name: 'Orders Completed',
            type: 'line',
            data: dailyOrderCompletionData.map(item => item.count),
            smooth: true,
            lineStyle: {
              color: '#52c41a',
              width: 3
            },
            itemStyle: {
              color: '#52c41a'
            },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
                  { offset: 1, color: 'rgba(82, 196, 26, 0.1)' }
                ]
              }
            }
          }
        ]
      };

      chart.setOption(option);

      // 响应式处理
      // Responsive handling
      const handleResize = () => chart.resize();
      window.addEventListener('resize', handleResize);

      return () => {
        chart.dispose();
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [dailyOrderCompletionData]);

  return (
    <div style={{ padding: '24px' }}>
      {/* Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Users"
              value={statisticData.users || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Workers"
              value={statisticData.workers || 0}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Orders"
              value={statisticData.orders || 0}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Today's New Orders"
              value={statisticData.todayOrders || 0}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Area */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        {/* 过去30天每天创建的订单量 - 柱状图 */}
        {/* Daily order creation for the past 30 days - Bar chart */}
        <Col span={12}>
          <Card style={{ height: '400px' }}>
            <div ref={orderCreationChartRef} style={{ height: '350px' }} />
          </Card>
        </Col>

        {/* 过去30天每天完成的订单量 - 折线图 */}
        {/* Daily order completion for the past 30 days - Line chart */}
        <Col span={12}>
          <Card style={{ height: '400px' }}>
            <div ref={orderCompletionChartRef} style={{ height: '350px' }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;


import React, { useEffect, useState, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { apiGetUserOrders } from '../../apis/order';
import { parseDate, ORDER_STATES, DEFAULT_ERROR_MSG } from '../../utils';
import { FlatList, View, StyleSheet, Alert, RefreshControl } from 'react-native';
import { Card, Text, ActivityIndicator, useTheme, Button, SegmentedButtons } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Order = {
  id: string;
  title: string;
  description: string;
  state: string;
  stateText: string;
  createTime: string;
  visitDate: string;
  completeTime?: String;
  uuid?: String;
};

type TabType = 'ongoing' | 'completed';

const OrderList = ({ navigation }: { navigation?: any }) => {
  const isFirstRender = useRef(true); // 标记是否首次渲染
  const { colors } = useTheme();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [isWorker, setIsWorker] = useState(false);
  const [trigger, setTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>('ongoing');
  const [refreshing, setRefreshing] = useState(false);

  const getStatusColor = (status: Order['state'], colors: any) => {
    switch (parseInt(status)) {
      case ORDER_STATES.ORDER_STATE_CREATED:
      case ORDER_STATES.ORDER_STATE_REJECTED:
        return colors.secondary;
      case ORDER_STATES.ORDER_STATE_USER_ACCEPTED:
      case ORDER_STATES.ORDER_STATE_FINISHED:
        return colors.tertiary;
      case ORDER_STATES.ORDER_STATE_CANCELLED:
        return '#777';
      default:
        return colors.primary;
    }
  };

  // 过滤订单数据
  const getFilteredOrders = () => {
    if (!orders) return [];

    if (activeTab === 'ongoing') {
      return orders.filter(order => [
        ORDER_STATES.ORDER_STATE_CREATED,
        ORDER_STATES.ORDER_STATE_ASSIGNED,
        ORDER_STATES.ORDER_STATE_REJECTED,
        ORDER_STATES.ORDER_STATE_ARRIVED,
        ORDER_STATES.ORDER_STATE_WORKER_COMPLETED,
      ].includes(parseInt(order.state)));
    } else {
      return orders.filter(order => [
        ORDER_STATES.ORDER_STATE_USER_ACCEPTED,
        ORDER_STATES.ORDER_STATE_CONTROVERSIAL,
        ORDER_STATES.ORDER_STATE_FINISHED,
        ORDER_STATES.ORDER_STATE_CANCELLED,
      ].includes(parseInt(order.state)));
    }
  };

  // 使用 useFocusEffect 替代 useEffect，只在tab被聚焦时执行
  useFocusEffect(
    React.useCallback(() => {
      if (isFirstRender.current) {
        getUserRole();
        // 首次渲染后设为 false
        isFirstRender.current = false;
        // 跳过首次执行
        return;
      }
      fetchData();
    }, [isWorker, trigger])
  );

  const getUserRole = async () => {
    const res = await AsyncStorage.getItem('isWorker');
    const a = res == '1';
    setIsWorker(a);
    setTrigger(prev => prev + 1);
  }

  const fetchData = async () => {
    setRefreshing(true);
    apiGetUserOrders().then(res => {
      const { data } = res;
      if (data && data.data) {
        setOrders(data.data);
      } else {
        throw new Error("Failed");
      }
    }).catch(err => {
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    }).finally(() => {
      setRefreshing(false);
    })
  }

  // 下拉刷新
  const onRefresh = () => {
    fetchData();
  };

  const renderItem = ({ item }: { item: Order }) => (
    <Card
      mode="elevated"
      style={styles.card}
      onPress={() => navigation?.navigate?.('orderDetail', { orderId: item.id })}
    >
      <View style={{ backgroundColor: getStatusColor(item.state, colors), ...styles.status }}><Text style={styles.statusText}>{item.stateText}</Text></View>
      <Card.Title style={styles.title} title={item.title} subtitle={item.description} titleNumberOfLines={2} subtitleNumberOfLines={2} />
      <Card.Content>
        <Text style={{ marginTop: 8, color: getStatusColor(item.state, colors) }}>
          Status: {item.stateText}
        </Text>
        <Text>Planned Visit Date: {item.visitDate}</Text>
        <Text>Create Time: {parseDate(item.createTime)}</Text>
      </Card.Content>
    </Card>
  );

  const filteredOrders = getFilteredOrders();

  return (
    <View style={styles.container}>
      {/* Tab 切换 */}
      <View style={styles.tabContainer}>
        <SegmentedButtons
          value={activeTab}
          onValueChange={setActiveTab}
          buttons={[
            {
              value: 'ongoing',
              label: 'Ongoing',
              labelStyle: activeTab == 'ongoing' && { color: '#fff' },
              style: [
                styles.tabButton,
                activeTab == 'ongoing' && { backgroundColor: isWorker ? colors.secondary : colors.primary, borderRadius: 8 }, // 选中时背景色
              ],
            },
            {
              value: 'completed',
              label: 'Completed',
              labelStyle: activeTab != 'ongoing' && { color: '#fff' },
              style: [
                styles.tabButton,
                activeTab != 'ongoing' && { backgroundColor: colors.tertiary, borderRadius: 8 }, // 选中时背景色
              ],
            },
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      <View style={styles.listContainer}>
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {activeTab === 'ongoing' ? 'No data' : 'No data'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredOrders}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  tabContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  segmentedButtons: {
    backgroundColor: '#fff',
  },
  tabButton: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  card: {
    position: 'relative',
    marginBottom: 16,
    backgroundColor: '#fff',
    overflow: 'hidden'
  },
  title: {
    marginTop: 20
  },
  status: {
    position: 'absolute',
    right: 0,
    top: 0,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 6,
    overflow: 'hidden',
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    paddingHorizontal: 6,
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default OrderList;

import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Card, Paragraph } from 'react-native-paper';
import dayjs from 'dayjs';

const WorkerScheduleScreen = () => {
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [orders, setOrders] = useState([] as any); // 全部待完成订单
  const [filteredOrders, setFilteredOrders] = useState([]); // 选中日期的订单

  // 模拟从后端获取“已接单且未完成”的订单
  useEffect(() => {
    const mockOrders = [
      { id: 1, title: 'Plumbing repair', address: 'Dublin City Center', date: '2025-08-10', time: '14:00' },
      { id: 2, title: 'Installing lights', address: 'Rathmines', date: '2025-08-10', time: '16:30' },
      { id: 3, title: 'Wall painting', address: 'Blanchardstown', date: '2025-08-11', time: '09:00' }
    ];
    setOrders(mockOrders);
  }, []);

  // 根据选中日期过滤订单
  useEffect(() => {
    const filtered = orders.filter((o: any) => o.date === selectedDate);
    setFilteredOrders(filtered);
  }, [selectedDate, orders]);

  return (
    <View style={styles.container}>
      {/* 日历 */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={{
          [selectedDate]: { selected: true, marked: true, selectedColor: '#6200ee' }
        }}
        theme={{
          selectedDayBackgroundColor: '#6200ee',
          todayTextColor: '#6200ee'
        }}
      />

      {/* 订单列表 */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item: any) => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No Data</Text>
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title title={item.title}></Card.Title>
            <Card.Content>
              <Text>Time: {item.time}</Text>
              <Text>Address: {item.address}</Text>
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
};

export default WorkerScheduleScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  card: {
    marginHorizontal: 10,
    marginVertical: 6,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 20,
  }
});

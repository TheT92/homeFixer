import React, { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Text, Card, Avatar, Divider, ActivityIndicator } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiGetMessages, apiMarkMessageAsRead } from '../../apis/message';
import { DEFAULT_ERROR_MSG } from '../../utils';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

type Message = {
  id: number;
  orderId?: number;
  toId: number;
  message: string;
  messageType: number;
  isWorker: boolean;
  isRead: number;
  createTime: string;
};

const Messages = ({ navigation }: { navigation: any }) => {
  const isFirstRender = useRef(true); // Mark whether it's the first render
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>({} as any);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isWorker, setIsWorker] = useState(false);
  const [trigger, setTrigger] = useState(0);

  const getUserRole = async () => {
    const res = await AsyncStorage.getItem('isWorker');
    const a = res == '1';
    setIsWorker(a);
    setTrigger(prev => prev + 1);
    const userInfoCache = await AsyncStorage.getItem('userInfo');
    if (userInfoCache) {
      setUserInfo(JSON.parse(userInfoCache));
    }
  }

  // Get message list
  const fetchData = async () => {

    try {
      setLoading(true);
      const response = await apiGetMessages();
      if (response.data && response.data.data) {
        setMessages(response.data.data);
      }
    } catch (error: any) {
      let errorMsg = (error.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Mark message as read
  const markMessageAsRead = async (messageId: number) => {
    try {
      await apiMarkMessageAsRead(messageId);
      // Update local message status
      setMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === messageId ? { ...msg, isRead: 1 } : msg
        )
      );
    } catch (error: any) {
      console.error('Failed to mark message as read:', error);
    }
  };

  // Handle message click
  const handleMessagePress = async (message: Message) => {
    // If message is unread, mark as read
    if (message.isRead === 0) {
      await markMessageAsRead(message.id);
    }

    // If there's an order ID, navigate to order detail page
    if (message.orderId) {
      navigation.navigate('orderDetail', { orderId: message.orderId });
    }
  };

  // 下拉刷新
  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  // 当用户信息变化时获取消息
  // Get messages when user info changes
  useFocusEffect(
    React.useCallback(() => {
      if (isFirstRender.current) {
        getUserRole();
        // 首次渲染后设为 false
        // Set to false after first render
        isFirstRender.current = false;
        // 跳过首次执行
        // Skip first execution
        return;
      }
      fetchData();
    }, [isWorker, trigger])
  );

  const getMessageIcon = (messageType: number) => {
    switch (messageType) {
      case 1: // 订单状态变化
        // Order status change
        return 'clipboard-text';
      case 2: // 用户评论
        // User comment
        return 'star';
      case 3: // 系统消息
        // System message
        return 'information';
      case 4: // 通知消息
        // Notification message
        return 'bell';
    default:
      return 'information';
  }
};

  const getMessageColor = (messageType: number) => {
    switch (messageType) {
      case 1: // 订单状态变化
        // Order status change
        return '#2196F3';
      case 2: // 用户评论
        // User comment
        return '#FF9800';
      case 3: // 系统消息
        // System message
        return '#F44336';
      case 4: // 通知消息
        // Notification message
      return '#4CAF50';
    default:
      return '#607D8B';
  }
};

  const getMessageTitle = (messageType: number) => {
    switch (messageType) {
      case 1:
        return 'Order Update';
      case 2:
        return 'User Comment';
      case 3:
        return 'System Message';
      case 4:
        return 'Notification';
      default:
        return 'Message';
    }
  };

  if (loading && messages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#002FA7" />
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>You'll see notifications about your orders here</Text>
          </View>
        ) : (
          messages.map((message, index) => (
          <TouchableOpacity
            key={message.id}
            onPress={() => handleMessagePress(message)}
            activeOpacity={0.7}
          >
              <Card style={[styles.messageCard, message.isRead === 0 && styles.unreadCard]}>
              <Card.Content style={styles.messageContent}>
                <View style={styles.messageHeader}>
                  <Avatar.Icon
                    size={30}
                      icon={getMessageIcon(message.messageType)}
                    color="#fff"
                      style={[styles.messageIcon, { backgroundColor: getMessageColor(message.messageType) }]}
                  />
                  <View style={styles.messageInfo}>
                      <Text style={[styles.messageTitle, message.isRead === 0 && styles.unreadTitle]}>
                        {getMessageTitle(message.messageType)}
                      </Text>
                      <Text style={styles.messageTime}>
                        {dayjs(message.createTime).fromNow()}
                    </Text>
                    </View>
                    {message.isRead === 0 && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.messageContent}>{message.message}</Text>
              </Card.Content>
            </Card>
              {index < messages.length - 1 && <Divider />}
          </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  messageCard: {
    margin: 8,
    elevation: 2,
    backgroundColor: '#fff',
  },
  unreadCard: {
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  messageIcon: {
    marginRight: 12,
  },
  messageInfo: {
    flex: 1,
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: '700',
  },
  messageTime: {
    fontSize: 12,
    color: '#666',
  },
  messageContent: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  } as any,
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2196F3',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default Messages;


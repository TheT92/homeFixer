import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Text, Card, Button, IconButton } from 'react-native-paper';
import { apiGetUserAddresses, apiDeleteAddress } from '../../apis/user';
import { DEFAULT_ERROR_MSG } from '../../utils';

type Address = {
  id: string;
  userId: string;
  name: string;
  address: string;
  houseNumber: string;
  latitude: string;
  longitude: string;
  completeTime?: String;
  delFlag?: String;
};

const ManageAddress = ({ navigation }: { navigation?: any }) => {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (address: Address) => {
    // 显示确认弹框
    Alert.alert(
      'Delete Address',
      `Are you sure you want to delete "${address.name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDelete(address.id),
        },
      ]
    );
  };

  const confirmDelete = async (addressId: string) => {
    try {
      setDeletingId(addressId);

      // 调用删除API
      await apiDeleteAddress(addressId);

      // 删除成功后更新本地状态
      if (addresses) {
        setAddresses(addresses.filter(addr => addr.id !== addressId));
      }

      // 显示成功消息
      Alert.alert('Success', 'Address deleted successfully');

    } catch (err: any) {
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    } finally {
      setDeletingId(null);
    }
  };

  useFocusEffect(
    useCallback(() => {
      // 每次页面聚焦时执行一次
      fetchData();
      // 如果需要清理
      return () => {
        console.log('Leave page');
      };
    }, [])
  );

  const fetchData = () => {
    apiGetUserAddresses().then(res => {
      const { data } = res;
      if (data && data.data) {
        console.log(data.data, '00000000000000000000000000000000000')
        setAddresses(data.data);
      } else {
        throw new Error("Failed");
      }
    }).catch(err => {
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    })
  }

  const renderAddressCard = ({ item }: { item: Address }) => (
    <Card style={styles.card} mode="elevated">
      {deletingId === item.id ? (
        <View style={styles.deletingOverlay}>
          <ActivityIndicator size="small" color="#666" />
          <Text style={styles.deletingText}>Deleting...</Text>
        </View>
      ) : (
        <View style={{flexDirection: 'row'}}>
          <View style={{ flex: 1 }}>
            <Text>{item.name}</Text>
            <Text>{item.address}</Text>
            <Text>{item.houseNumber}</Text>
          </View>
          <IconButton
            icon="delete"
            onPress={() => handleDelete(item)}
            disabled={deletingId === item.id}
            iconColor={deletingId === item.id ? '#ccc' : '#f44336'}
          />
        </View>
      )
      }
    </Card>
  );

  return (
    <View style={styles.container}>
      {!addresses ? (
        <ActivityIndicator style={{ flex: 1 }} animating={true} size="large" />
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={item => item.id}
          renderItem={renderAddressCard}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No addresses found</Text>
              <Text style={styles.emptySubtext}>Add your first address to get started</Text>
            </View>
          }
        />
      )}
      <Button
        mode="contained"
        icon="plus"
        style={styles.addButton}
        onPress={() => navigation?.navigate?.('addAddress')}
      >
        Add Address
      </Button>
    </View>
  );
};

export default ManageAddress;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
    backgroundColor: '#fff'
  },
  title: {
    marginBottom: 16
  },
  card: {
    padding: 16,
    marginBottom: 10,
    backgroundColor: '#fff',
    position: 'relative'
  },
  deletingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  deletingText: {
    marginLeft: 8,
    color: '#666',
    fontSize: 14,
  },
  addButton: {
    marginTop: 16,
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

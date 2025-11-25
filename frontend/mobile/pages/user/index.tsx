import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, StyleSheet, Alert } from 'react-native';
import { apiGetUserInfo } from '../../apis/user';
import { apiGetWorkerInfo } from '../../apis/worker';
import { Text, Avatar, List, Divider, Button, useTheme, IconButton } from 'react-native-paper';

const UserProfile = ({ navigation }: { navigation?: any }) => {
  const isFirstRender = useRef(true); // 标记是否首次渲染
  const [trigger, setTrigger] = useState(0);
  const { colors } = useTheme();
  const [isWorker, setIsWorker] = useState(false);
  const [userInfo, setUserInfo] = useState<any>({} as any);

  const handleLogout = async () => {
    console.log('User logged out');
    await AsyncStorage.removeItem('userInfo');
    await AsyncStorage.removeItem('isWorker');
    await AsyncStorage.removeItem('userToken');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  // 使用 useFocusEffect 替代 useEffect，只在tab被聚焦时执行
  useFocusEffect(
    React.useCallback(() => {
      if (isFirstRender.current) {
        console.log('----------------------------------')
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
    const func = isWorker ? apiGetWorkerInfo : apiGetUserInfo;
    console.log('Fetching user info from:', func.name);
    func()
      .then((res) => {
        const { data } = res;
        if (!!data.data.email) {
          console.log(data.data, '-----------------------------------------')
          setUserInfo({ ...res.data?.data });
          AsyncStorage.setItem('userInfo', JSON.stringify(data.data));
        } else {
          throw new Error("Failed");
        }
      })
      .catch((error) => {
        console.error('Error fetching user info:', error);
      });
  }

  return (
    <View style={styles.container}>
      <View style={styles.profileSection}>
        <Avatar.Image style={{ backgroundColor: isWorker ? colors.secondary : colors.primary }} size={80} source={userInfo.avatar ? { uri: userInfo.avatar } : require('../../assets/avatar.png')} />
        <View style={{ marginTop: 10, alignItems: 'center' }}>
          <Text style={styles.name}>{userInfo.firstName} {userInfo.lastName}</Text>
          <Text style={styles.email}>{userInfo.email}</Text>
        </View>
        {isWorker && userInfo.email ? (
          <View style={{ alignItems: 'center' }}>
            <View style={styles.rating}>
              <IconButton
                icon={'star'}
                iconColor={'#FFD700'}
                size={36}
                style={styles.star}
              />
              <Text style={styles.ratingNum}>{Number(userInfo.averageRating).toFixed(2)}</Text>
            </View>
            <Text style={styles.ratingTitle}>My average rating</Text>
          </View>
        ) : null}
      </View>

      <Divider />

      <List.Section>
        <List.Item
          title="Edit Profile"
          left={(props) => <List.Icon {...props} icon="account-edit" />}
          onPress={() => navigation?.navigate?.(isWorker ? 'editWorkerProfile' : 'editProfile')}
        />
        <List.Item
          title="Change Password"
          left={(props) => <List.Icon {...props} icon="lock-reset" />}
          onPress={() => navigation?.navigate?.('changePassword')}
        />
        {isWorker ? (
          <List.Item
            title="My work Categories"
            left={(props) => <List.Icon {...props} icon="note-multiple" />}
            onPress={() => navigation?.navigate?.('manageCategories')}
          />
        ) : (
          <List.Item
            title="Manage Addresses"
            left={(props) => <List.Icon {...props} icon="map-marker" />}
            onPress={() => navigation?.navigate?.('manageAddress')}
          />
        )}
      </List.Section>

      <Divider />

      <Button
        mode="outlined"
        onPress={handleLogout}
        style={styles.logoutButton}
        textColor={colors.error}
      >
        Logout
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: '#666',
  },
  logoutButton: {
    marginTop: 40,
    borderColor: '#e53935',
  },
  rating: {
    margin: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    height: 36,
    margin: 0,
    padding: 0,
    marginHorizontal: -6
  },
  ratingTitle: {
    paddingRight: 4,
    fontSize: 14,
    fontWeight: 100,
    marginBottom: 0
  },
  ratingNum: {
    fontSize: 50,
    fontWeight: 500,
    marginBottom: 0
  }
});

export default UserProfile;

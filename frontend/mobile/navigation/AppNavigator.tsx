import React, { useRef, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
// 使用 '@react-navigation/native-stack'会导致谷歌地图页面返回时崩溃，要改为以下库，且在screen中声明detachPreviousScreen: true
// Using '@react-navigation/native-stack' causes Google Maps page to crash when returning, need to use the following library and declare detachPreviousScreen: true in screen
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from 'react-native-paper';
import { setNavigationRef } from '../apis/api';

import HomeScreen from '../pages/home/index';
import LoginScreen from '../pages/login/index';
import SignupScreen from '../pages/signup/index';
import OrderList from '../pages/order/list';
import NewOrder from '../pages/order/newOrder';
import OrderDetail from '../pages/order/orderDatail';
import Profile from '../pages/user/index';
import EditProfile from '../pages/user/editProfile';
import EditWorkerProfile from '../pages/user/editWorkerProfile';
import ChangePassword from '../pages/user/changePassword';
import ManageAddress from '../pages/user/manageAddress';
import ManageCategories from '../pages/user/manageCategories';
import QRScanner from '../pages/common/QRScanner';
import MapScreen from '../pages/map/map';
import AddAddress from '../pages/user/addAddress';
import WorkerCalendar from '../pages/order/workerCalendar';
import Messages from '../pages/messages/index';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Tab导航器
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'OrdersTab') {
            iconName = focused ? 'clipboard-list' : 'clipboard-list-outline';
          } else if (route.name === 'MessagesTab') {
            iconName = focused ? 'message' : 'message-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'account' : 'account-outline';
          }
          return <Icon source={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#002FA7',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { backgroundColor: '#fff' },
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen} 
        options={{ 
          title: 'Home Fixer',
          headerTitle: 'Home Fixer'
        }}
      />
      <Tab.Screen 
        name="OrdersTab" 
        component={OrderList} 
        options={{ 
          title: 'Orders',
          headerTitle: 'My Orders'
        }}
      />
      <Tab.Screen 
        name="MessagesTab" 
        component={Messages} 
        options={{ 
          title: 'Messages',
          headerTitle: 'Messages'
        }}
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={Profile} 
        options={{ 
          title: 'My',
          headerTitle: 'My Profile'
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const navigationRef = useRef(null);

  useEffect(() => {
    if (navigationRef.current) {
      setNavigationRef(navigationRef.current);
    }
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator initialRouteName="MainTabs">
        <Stack.Screen 
          name="MainTabs" 
          component={TabNavigator} 
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Login' }} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ title: 'Signup' }} />
        <Stack.Screen name="newOrder" component={NewOrder} options={{ title: 'New order' }} />
        <Stack.Screen name="orderDetail" component={OrderDetail} options={{ title: 'Order detail', detachPreviousScreen: true }} />
        <Stack.Screen name="editProfile" component={EditProfile} options={{ title: 'Edit profile' }} />
        <Stack.Screen name="editWorkerProfile" component={EditWorkerProfile} options={{ title: 'Edit profile' }} />
        <Stack.Screen name="changePassword" component={ChangePassword} options={{ title: 'Change Password' }} />
        <Stack.Screen name="manageAddress" component={ManageAddress} options={{ title: 'Manage Addresses' }} />
        <Stack.Screen name="manageCategories" component={ManageCategories} options={{ title: 'Manage Categories' }} />
        <Stack.Screen name="qrScanner" component={QRScanner} options={{ title: 'QR Scanner' }} />
        <Stack.Screen name="mapScreen" component={MapScreen} options={{ title: 'Map', detachPreviousScreen: true }} />
        <Stack.Screen name="addAddress" component={AddAddress} options={{ title: 'Add Address' }} />
        <Stack.Screen name="workerCalendar" component={WorkerCalendar} options={{ title: 'My Schedule' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator; 
import React, { useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, View, Text, StyleSheet, Image, Alert, Dimensions, FlatList, RefreshControl } from 'react-native';
import { Button, Card, useTheme } from 'react-native-paper';
import QRCode from 'react-native-qrcode-svg';
import { Calendar } from 'react-native-calendars';
import { apiOnline, apiOffline, apiGetWorkerOnlineState } from '../../apis/worker';
import { apiGetUserPendingOrder, apiGetWorkerOrders } from '../../apis/order';
import { DEFAULT_ERROR_MSG, parseDate } from '../../utils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';

type Order = {
    id: string;
    title: string;
    description: string;
    state: string;
    stateText: string;
    createTime: string;
    completeTime?: String;
    uuid?: String;
};

type WorkerOrder = {
    id: string;
    title: string;
    address: string;
    visitDate: string;
    visitTime?: string;
    state: string;
};

const Home = ({ navigation }: { navigation: any }) => {
    const isFirstRender = useRef(true); // 标记是否首次渲染
    // Mark whether it's the first render
    const { colors } = useTheme();
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [userInfo, setUserInfo] = useState<any>({} as any);
    const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
    const [isWorker, setIsWorker] = useState(false);
    const [trigger, setTrigger] = useState(0);
    const [isOnline, setIsOnline] = useState(false);

    // 日历相关状态
    // Calendar related state
    const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
    const [workerOrders, setWorkerOrders] = useState<WorkerOrder[]>([]);
    const [filteredOrders, setFilteredOrders] = useState<WorkerOrder[]>([]);

    const styles = StyleSheet.create({
        textPrimary: {
            color: colors.primary
        },
        container: {
            flex: 1,
            backgroundColor: '#fff'
        },
        tip: {
            fontSize: 20,
            fontWeight: 300,
            lineHeight: 40,
        },
        tip2: {
            fontSize: 24,
            fontWeight: 500,
            lineHeight: 40,
            color: colors.primary,
        },
        detail: {
            padding: 16,
            flex: 1,
        },
        banner: {
            width: '100%',
            height: Dimensions.get('window').width * (9 / 16),
            marginBottom: 16,
        },
        head: {
            flex: 1,
            flexDirection: 'row',
            marginBottom: 16,
        },
        image: {
            width: 50,
            height: 50,
            marginRight: 10
        },
        welcome: {
            fontSize: 24,
            fontWeight: 'bold',
            width: '100%',
            flex: 1,
            flexWrap: 'wrap'
        },
        current: {
            marginBottom: 40,
            backgroundColor: '#fff',
        },
        info: {
            fontSize: 20,
            color: colors.primary,
            fontWeight: 'bold'
        },
        orderDetails: {
            marginBottom: 10,
        },
        label: {
            fontWeight: 'bold',
        },
        newOrder: {
            marginTop: 10,
            marginBottom: 10,
            marginHorizontal: 16,
        },
        qrCodeContainer: {
            alignItems: 'center',
            marginVertical: 20,
        },
        switchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
        },
        online: {
            marginTop: 10,
            marginBottom: 10,
            marginHorizontal: 16,
        },
        offline: {
            marginTop: 10,
            marginBottom: 10,
            marginHorizontal: 16,
        },
        calendarContainer: {
            marginBottom: 20,
        },
        calendar: {
            backgroundColor: '#fff',
        },
        calendarTitle: {
            paddingTop: 10,
            fontSize: 18,
            fontWeight: 'bold',
            textAlign: 'center',
            color: colors.secondary,
            backgroundColor: '#fff',

        },
        orderCard: {
            marginHorizontal: 10,
            marginVertical: 6,
            backgroundColor: '#fff'
        },
        emptyText: {
            textAlign: 'center',
            color: '#888',
            marginTop: 20,
            marginBottom: 20,
        }
    });

    const handleOnline = () => {
        setLoading(true);
        apiOnline().then(res => {
            Alert.alert("You are online")
            setIsOnline(true);
        }).catch(err => {
            Alert.alert('Error', err.response?.data?.message || DEFAULT_ERROR_MSG);
        }).finally(() => {
            setLoading(false);
        });
    }

    const handleOffline = () => {
        setLoading(true);
        apiOffline().then(res => {
            Alert.alert("You are offline");
            setIsOnline(false);
        }).catch(err => {
            Alert.alert('Error', err.response?.data?.message || DEFAULT_ERROR_MSG);
        }).finally(() => {
            setLoading(false);
        });
    }

    // 获取工人订单数据
    // Get worker order data
    const fetchWorkerOrders = () => {
        if (isWorker) {
            apiGetWorkerOrders().then(res => {
                const { data } = res;
                if (data && data.data) {
                    setWorkerOrders(data.data);
                }
            }).catch(err => {
                console.log('Failed to load worker orders:', err);
            });
        }
    };

    // 根据选中日期过滤订单
    // Filter orders based on selected date
    useEffect(() => {
        if (workerOrders.length > 0) {
            const filtered = workerOrders.filter((order: WorkerOrder) =>
                dayjs(order.visitDate).format('YYYY-MM-DD') === selectedDate
            );
            setFilteredOrders(filtered);
        }
    }, [selectedDate, workerOrders]);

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

    // 检测userToken是否存在
    // Check if userToken exists
    useEffect(() => {
        const checkToken = async () => {
            try {
                const token = await AsyncStorage.getItem('userToken');
                if (!token) {
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                    });
                }
            } catch (error) {
                navigation.reset({
                    index: 0,
                    routes: [{ name: 'Login' }],
                });
            }
        };

        checkToken();
    }, []);

    const getUserRole = async () => {
        const res = await AsyncStorage.getItem('isWorker');
        const a = res == '1';
        setIsWorker(a);
        setTrigger(prev => prev + 1);
        const userInfoCache = await AsyncStorage.getItem('userInfo');
        console.log(userInfoCache, '11111111111111111111111')
        if (userInfoCache) {
            
            setUserInfo(JSON.parse(userInfoCache));
        }
    }

    const fetchData = () => {
        setRefreshing(true);
        if (!isWorker) {
            apiGetUserPendingOrder().then(res => {
                const { data } = res;
                console.log(data, '00000000000000000000000000000000000')
                if (data && data.data && data.data.id) {
                    setCurrentOrder({ ...data.data });
                } else {
                    setCurrentOrder(null);
                }
            }).catch(err => {
                console.log(err, '11111111111111111111111111111')
            }).finally(() => {
                setRefreshing(false);
            })
        } else {
            // 获取工人在线状态
            // Get worker online status
            apiGetWorkerOnlineState().then((res) => {
                const result = !!(res.data?.data)
                setIsOnline(result);
            }).catch(err => {
                console.log(err, '11111111111111111111111111111')
            }).finally(() => {
                setRefreshing(false);
            })

            // 获取工人订单
            // Get worker orders
            fetchWorkerOrders();
        }
    }

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.detail}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchData} />}
            >
                <View style={styles.head}>
                    <Image style={styles.image} source={require('../../assets/logo.png')} />
                    <Text style={styles.welcome}>Welcome to Home Fixer!</Text>
                </View>
                {
                    isWorker ? (
                        <View style={styles.calendarContainer}>
                            {/* {
                                userInfo.isBlocked ? (
                                    <Card style={{ marginBottom: 16, padding: 16, backgroundColor: '#ff4646ff' }} mode='elevated'>
                                        <Text style={{ color: '#fff', textAlign: 'center', fontSize: 18, }}>Your account has been blocked until {userInfo.blockUntil ? parseDate(userInfo.blockUntil) : 'Unknown'}. Please abide by the platform rules.</Text>
                                    </Card>
                                ) : null
                            } */}
                            <Card style={styles.calendar} mode='elevated'>
                                <Text style={styles.calendarTitle}>My Work Schedule</Text>
                                <Calendar
                                    onDayPress={(day) => setSelectedDate(day.dateString)}
                                    markedDates={{
                                        [selectedDate]: { selected: true, marked: true, selectedColor: colors.secondary }
                                    }}
                                    theme={{
                                        selectedDayBackgroundColor: colors.secondary,
                                        todayTextColor: colors.secondary
                                    }}
                                />
                            </Card>

                            {/* Orders for selected date */}
                            <View style={{ marginTop: 15 }}>
                                <Text style={styles.calendarTitle}>Orders for {selectedDate}</Text>
                                {filteredOrders.length > 0 ? (
                                    <FlatList
                                        data={filteredOrders}
                                        keyExtractor={(item: WorkerOrder) => item.id.toString()}
                                        scrollEnabled={false}
                                        renderItem={({ item }) => (
                                            <Card style={styles.orderCard} onPress={() => navigation.navigate('orderDetail', { orderId: item.id })}>
                                                <Card.Title title={item.title}></Card.Title>
                                                <Card.Content>
                                                    <Text>Address: {item.address}</Text>
                                                    {item.visitTime && <Text>Time: {item.visitTime}</Text>}
                                                    <Text>State: {item.state}</Text>
                                                </Card.Content>
                                            </Card>
                                        )}
                                    />
                                ) : (
                                    <Text style={styles.emptyText}>No orders for this date</Text>
                                )}
                            </View>
                        </View>
                    ) : (
                        <View>
                            <Image style={styles.banner} resizeMode='cover' source={require('../../assets/banner.png')} />
                            {
                                currentOrder ? (
                                    <Card mode='elevated' style={styles.current}>
                                        <Card.Title title={<Text style={styles.info}>You have an order in progress</Text>} />
                                        <Card.Content>
                                            <View style={styles.orderDetails}>
                                                {/* <Text><Text style={styles.label}>Category:</Text> {currentOrder.cate}</Text> */}
                                                {/* <Text><Text style={styles.label}>Address:</Text> {currentOrder.address}</Text> */}
                                                <Text><Text style={styles.label}>Title:</Text> {currentOrder.title}</Text>
                                                <Text><Text style={styles.label}>Crate Time:</Text> {parseDate(currentOrder.createTime)}</Text>
                                            </View>
                                            {
                                                currentOrder.state == '1' ? (
                                                    <View style={styles.qrCodeContainer}>
                                                        <QRCode
                                                            value={JSON.stringify({ orderId: currentOrder.id })}
                                                            size={150}
                                                        />
                                                        <Text style={{ marginTop: 10 }}>Show this QR code to worker</Text>
                                                        <Text>(For service verification when worker arrive)"</Text>
                                                    </View>
                                                ) : null
                                            }


                                            <Button mode='outlined' onPress={() => navigation.navigate('orderDetail', { orderId: currentOrder.id })}>View Detail</Button>
                                        </Card.Content>
                                    </Card>
                                ) : (
                                    <View>
                                    <Text style={styles.tip}>Need housekeeping services?</Text>
                                    <Text style={styles.tip}>Click <Text style={styles.tip2}>"New Order"</Text></Text>
                                    </View>
                                )
                            }

                        </View>
                    )
                }
            </ScrollView>
            {
                isWorker ? (
                    isOnline ? (
                        <Button mode='contained' loading={loading} disabled={loading} buttonColor={colors.secondary} style={styles.offline} onPress={handleOffline}>
                            Go offline
                        </Button>
                    ) : (
                        <Button mode='contained' loading={loading} disabled={loading} buttonColor={colors.tertiary} style={styles.online} onPress={handleOnline}>
                            Go online
                        </Button>
                    )
                ) : (
                    <Button icon="plus" onPress={() => navigation.navigate('newOrder')} mode='contained' style={styles.newOrder}>
                        New Order
                    </Button>
                )
            }
        </View>
    );
};

export default Home;
import React, { useState, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import QRCode from 'react-native-qrcode-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text, Card, useTheme, List, Chip, TextInput, Button, Portal, Modal, IconButton, ActivityIndicator, HelperText, Icon } from 'react-native-paper';
import { parseDate, ORDER_STATES, DEFAULT_ERROR_MSG } from '../../utils';
import { apiGetOrderDetail, apiCancelOrder, apiAcceptQuality, apiRejectQuality, apiAddComment, apiWorkerComplete, apiWorkerReject } from '../../apis/order';
import { CAN_ORDER_CANCEL, CAN_ORDER_ACCEPT, CAN_ORDER_ARGUE, CAN_WORKER_ARRIVE, CAN_WORKER_REJECT, CAN_WORKER_COMPLETE_ORDER, CAN_ORDER_COMMENT } from '../../constants';
import PhotoGrid from '../../components/PhotoGrid';

interface OrderDetailProps {
    title: string;
    description: string;
    state: string;
    stateText: string;
    createTime: string;
    visitDate: string;
    completeTime?: string;
    workerName?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    categoryText?: string;
    images: [];
    worker?: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
        rating?: number;
        latitude?: number;
        longitude?: number;
    };
    comment: string;
    rating: number;
    stateLogs: { id: String, createTime: String, description: string, orderId: String, orderState: String, orderStateText: String }[];
}


const OrderDetail = ({ navigation, route }: { navigation: any, route?: any }) => {
    const { colors } = useTheme();
    const isFirstRender = useRef(true); // 标记是否首次渲染
    const [loading, setLoading] = useState(true);
    const [commentSubmitting, setCommentSubmitting] = useState(false);
    const [trigger, setTrigger] = useState(0);
    const { orderId } = route.params;
    const theme = useTheme();
    const [isWorker, setIsWorker] = useState(false);
    const [orderDetail, setOrderDetail] = useState<OrderDetailProps>({
        title: '/',
        description: '/',
        state: '/',
        stateText: '/',
        createTime: '',
        visitDate: '/',
        address: '/',
        latitude: 0,
        longitude: 0,
        workerName: '/',
        worker: {} as any,
        stateLogs: [],
        categoryText: '/',
        images: [],
        comment: '',
        rating: 0
    });
    const [comment, setComment] = useState('');
    const [visible, setVisible] = React.useState(false);
    const [showCommentPad, setShowCommentPad] = useState(true);
    const [commentErrors, setCommentErrors] = useState<{ [key: string]: string }>({});

    // New confirmation modal state
    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [confirmModalTitle, setConfirmModalTitle] = useState('');
    const [confirmModalMessage, setConfirmModalMessage] = useState('');
    const [confirmModalAction, setConfirmModalAction] = useState<(() => void) | null>(null);
    const [confirmModalLoading, setConfirmModalLoading] = useState(false);

    const [rating, setRating] = useState(0);
    const [activeStar, setActiveStar] = useState(0);
    const maxStars = 5;

    // Map related state
    const [region, setRegion] = useState({
        // Default Dublin
        latitude: 53.349805,
        longitude: -6.26031,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });

    const showModal = () => setVisible(true);
    const hideModal = () => setVisible(false);

    // General confirmation modal function
    const showConfirmModal = (title: string, message: string, action: () => void) => {
        setConfirmModalTitle(title);
        setConfirmModalMessage(message);
        setConfirmModalAction(() => action);
        setConfirmModalVisible(true);
    };

    const hideConfirmModal = () => {
        setConfirmModalVisible(false);
        setConfirmModalTitle('');
        setConfirmModalMessage('');
        setConfirmModalAction(null);
        setConfirmModalLoading(false);
    };

    const executeConfirmAction = () => {
        if (confirmModalAction) {
            setConfirmModalLoading(true);
            confirmModalAction();
        }
    };

    // Comment validation functions
    const validateRating = (rating: number) => {
        return rating > 0;
    };

    const validateComment = (comment: string) => {
        return comment.trim().length >= 5 && comment.trim().length <= 500;
    };

    const validateCommentForm = () => {
        const newErrors: { [key: string]: string } = {};

        // Rating validation
        if (!validateRating(rating)) {
            newErrors.rating = 'Please select a rating';
        }

        // Comment validation
        if (!comment.trim()) {
            newErrors.comment = 'Comment is required';
        } else if (!validateComment(comment)) {
            newErrors.comment = 'Comment must be between 5 and 500 characters';
        }

        setCommentErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmitComment = () => {
        if (!validateCommentForm()) {
            return;
        }
        setCommentSubmitting(true);
        // Submit comment logic here
        console.log('Comment submitted:', { rating, comment: comment.trim() });
        apiAddComment(orderId, { rating, comment }).then(res => {
            Alert.alert("Success", "Thank you for your rating!");
            // Clear form
            setRating(0);
            setComment('');
            setCommentErrors({});
            setShowCommentPad(false);
            fetchData();
        }).catch(err => {
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert("Error", errorMsg);
        }).finally(() => {
            setCommentSubmitting(false);
        })
    };

    const clearCommentError = (field: string) => {
        if (commentErrors[field]) {
            setCommentErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const getStatusColor = (status: OrderDetailProps['state']) => {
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

    const fetchData = () => {
        setLoading(true);
        apiGetOrderDetail(orderId).then(res => {
            const { data } = res;
            if (data && data.data) {
                console.log(data.data, '111111111111111111')
                setOrderDetail(data.data);
                // Update map region
                setTimeout(() => {
                    if (data.data.latitude) {
                        const newRegion = {
                            latitude: data.data.latitude,
                            longitude: data.data.longitude,
                            latitudeDelta: 0.01,
                            longitudeDelta: 0.01,
                        };
                        setRegion(newRegion);
                    }
                }, 100);
            } else {
                throw new Error("Failed");
            }
        }).catch(err => {
            console.log(err, 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx')
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert('Error', errorMsg);
        }).finally(() => {
            setLoading(false);
        })
    }

    const getUserRole = async () => {
        const res = await AsyncStorage.getItem('isWorker');
        const flag = res == '1';
        setIsWorker(flag);
        setTrigger(prev => prev + 1);
    }

    // Use useFocusEffect instead of useEffect to ensure data is refetched every time the page gains focus
    useFocusEffect(
        React.useCallback(() => {
            if (isFirstRender.current) {
                getUserRole();
                // Set to false after first render
                isFirstRender.current = false;
                // Skip first execution
                return;
            }
            fetchData();
        }, [isWorker, trigger])
    );



    // Cancel order
    const onCancelOrder = () => {
        setLoading(true);
        apiCancelOrder(orderId).then(res => {
            Alert.alert("Success", "Order cancelled successfully!");
            fetchData();
        }).catch(err => {
            console.log(err, 'xxxxxxxxxxxxxxxxxxxxxxxx')
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert("Error", errorMsg);
        }).finally(() => {
            hideConfirmModal();
            setLoading(false);
        });
    };

    // Worker rejects order
    const onRejectOrder = () => {
        setLoading(true);
        apiWorkerReject(orderId).then(res => {
            Alert.alert("Success", "Order rejected successfully!");
            navigation.goBack && navigation.goBack();
        }).catch(err => {
            console.log(err, 'xxxxxxxxxxxxxxxxxxxxxxxx')
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert("Error", errorMsg);
        }).finally(() => {
            hideConfirmModal();
            setLoading(false);
        });
    };

    // Customer quality acceptance
    const onAcceptQuality = () => {
        setLoading(true);
        apiAcceptQuality(orderId).then(res => {
            Alert.alert("Success", "Order quality accepted successfully!");
            fetchData();
        }).catch(err => {
            setLoading(false);
            console.log(err, 'xxxxxxxxxxxxxxxxxxxxxxxx')
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert("Error", errorMsg);
        }).finally(() => {
            hideConfirmModal();
        });
    };

    // Customer rejects acceptance
    const onRejectQuality = () => {
        setLoading(true);
        apiRejectQuality(orderId).then(res => {
            Alert.alert("Success", "Your issue has been reported and we will contact you as soon as possible!");
            fetchData();
        }).catch(err => {
            setLoading(false);
            console.log(err, 'xxxxxxxxxxxxxxxxxxxxxxxx')
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert("Error", errorMsg);
        }).finally(() => {
            hideConfirmModal();
        });
    };

    const handleComplete = () => {
        setLoading(true);
        apiWorkerComplete(orderId).then(res => {
            console.log(res, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')
            Alert.alert("Success", "Order completed successfully!");
            fetchData();
        }).catch(err => {
            setLoading(false);
            console.log(err, 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb')
            let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
            Alert.alert('Error', errorMsg);
        }).finally(() => {
            hideConfirmModal();
        });
    };

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: '#f9f9f9'
        },
        detail: {
            flex: 1,
            marginTop: 16,
        },
        comment: {
            marginHorizontal: 16,
            marginBottom: 16,
            backgroundColor: '#fff'
        },
        closeIcon: {
            position: 'absolute',
            right: 0,
            top: 0,
            zIndex: 10
        },
        btns: {
            flexDirection: 'row',
            justifyContent: 'center'
        },
        input: {
            marginBottom: 16,
            backgroundColor: '#fff'
        },
        info: {
            position: 'relative',
            marginBottom: 16,
            marginHorizontal: 16,
            backgroundColor: '#fff',
            overflow: 'hidden',
            borderRadius: 8,
        },
        pageLoading: {
            position: 'absolute',
            flex: 1,
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            zIndex: 10,
            backgroundColor: '#fff'
        },
        status: {
            position: 'absolute',
            right: 0,
            top: 0,
            backgroundColor: colors.secondary,
            borderTopRightRadius: 8,
            borderBottomLeftRadius: 8,
            overflow: 'hidden'
        },
        statusText: {
            color: '#fff',
            fontSize: 12,
            paddingHorizontal: 10,
            paddingVertical: 6,
            lineHeight: 12
        },
        content: {
            marginTop: 20,
            paddingHorizontal: 20,
            paddingBottom: 20
        },
        qrCodeContainer: {
            alignItems: 'center',
            marginVertical: 20,
            padding: 16,
            backgroundColor: '#f8f9fa',
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#e9ecef',
        },
        title: {
            fontWeight: 'bold',
            fontSize: 20,
            marginTop: 10,
            marginBottom: 6,
            paddingRight: 30
        },
        desc: {
            fontSize: 18,
            marginBottom: 12,
            color: '#333'
        },
        label: {
            marginTop: 8,
            fontWeight: 'bold',
            fontSize: 16,
            color: '#2c3e50',
            marginBottom: 8,
            letterSpacing: 0.5
        },
        labelValue: {
            fontSize: 15,
            color: '#34495e',
        },
        categoryChip: {
            backgroundColor: '#e3f2fd',
            borderColor: '#2196f3',
            borderRadius: 4,
        },
        categoryChipText: {
            color: '#1976d2',
            fontSize: 12,
            lineHeight: 16,
        },

        flexStart: {
            alignItems: 'flex-start'
        },
        card: {
            marginBottom: 16,
            marginHorizontal: 16,
            backgroundColor: '#fff',
            borderRadius: 12,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 3,
        },
        mb16: {
            marginBottom: 16
        },
        modal: {
            marginHorizontal: 30,
            backgroundColor: 'white',
            padding: 20,
            borderRadius: 12
        },
        workerName: {
            fontSize: 18,
            fontWeight: '700',
            marginBottom: 6,
            color: '#2c3e50'
        },
        workerEmail: {
            fontSize: 14,
            color: '#7f8c8d',
            marginBottom: 12,
            fontWeight: '400'
        },
        ratingContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 8,
        },
        ratingLabel: {
            fontSize: 14,
            color: '#34495e',
            marginRight: 8,
            fontWeight: '600'
        },
        starsContainer: {
            flexDirection: 'row',
        },
        ratingStar: {
            marginHorizontal: 2,
        },
        // Map related styles
        mapContainer: {
            height: 300,
            marginVertical: 10,
            borderRadius: 8,
            overflow: 'hidden',
        },
        map: {
            flex: 1,
            borderRadius: 8,
        },
        addressInfo: {
            marginTop: 10,
            padding: 10,
            backgroundColor: '#f5f5f5',
            borderRadius: 8,
        },
        addressLabel: {
            fontSize: 14,
            fontWeight: 'bold',
            color: '#333',
            marginBottom: 4,
        },
        addressText: {
            fontSize: 14,
            color: '#666',
            lineHeight: 20,
        },
        commentButton: {
            marginTop: 16,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: '700',
            color: '#2c3e50',
            marginTop: 16,
            marginBottom: 16,
            borderBottomWidth: 2,
            borderBottomColor: '#ecf0f1',
            paddingBottom: 8
        },
        photoGrid: {
            marginBottom: 16,
        },
        operation: {
            marginHorizontal: 16,
        },
        timeline: {
            flexDirection: 'row',
            justifyContent: 'center',
            paddingVertical: 16,
        },
        timelineContent: {
            flex: 1,
            paddingLeft: 24
        },
        // New styles
        infoSection: {
            marginBottom: 16,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: '#ecf0f1'
        },
        infoSectionLast: {
            marginBottom: 24,
            paddingBottom: 0,
            borderBottomWidth: 0
        },
        workerSection: {
            backgroundColor: '#f8f9fa',
            padding: 16,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#e9ecef',
            marginTop: 16
        },
        workerSectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: '#2c3e50',
            marginBottom: 12,
            letterSpacing: 0.5
        },
        qrCodeText: {
            marginTop: 12,
            fontSize: 14,
            color: '#7f8c8d',
            textAlign: 'center',
            lineHeight: 20
        },
        qrCodeSubText: {
            fontSize: 12,
            color: '#95a5a6',
            textAlign: 'center',
            fontStyle: 'italic'
        },
        confirmButton: {
            marginRight: 10,
        },
        cancelButton: {
            marginLeft: 10,
        },
        confirmModalTitle: {
            fontSize: 18,
            fontWeight: '700',
            marginBottom: 10,
            textAlign: 'center',
        },
        confirmModalMessage: {
            fontSize: 14,
            color: '#333',
            textAlign: 'center',
            marginBottom: 20,
        },
    });

    return (
        <View style={styles.container}>
            <ScrollView style={styles.detail}>
                {
                    !isWorker && CAN_ORDER_COMMENT(orderDetail.state) && showCommentPad ? (
                        <Card style={styles.comment}>
                            <Card.Content>
                                <IconButton
                                    icon={'close'}
                                    iconColor={'#333'}
                                    size={30}
                                    style={styles.closeIcon}
                                    onPress={() => { setShowCommentPad(false) }}
                                />
                                <Text style={styles.title}>Order has completed, Leave a comment</Text>

                                <View style={{ flexDirection: 'row' }}>
                                    {[...Array(maxStars)].map((_, index) => {
                                        const starValue = index + 1;
                                        return (
                                            <IconButton
                                                key={index}
                                                icon={starValue <= rating ? 'star' : 'star-outline'}
                                                iconColor={starValue <= rating ? '#FFD700' : '#ccc'}
                                                size={30}
                                                style={{ height: 30 }}
                                                onPress={() => {
                                                    setRating(starValue);
                                                    clearCommentError('rating');
                                                }}
                                                onPressIn={() => setActiveStar(starValue)}
                                                onPressOut={() => setActiveStar(0)}
                                            />
                                        );
                                    })}
                                </View>
                                {commentErrors.rating && (
                                    <HelperText type="error" visible={true}>
                                        {commentErrors.rating}
                                    </HelperText>
                                )}

                                <TextInput
                                    mode="outlined"
                                    label="Comment"
                                    multiline={true}
                                    numberOfLines={4}
                                    style={[styles.input, { height: 120 }]}
                                    value={comment}
                                    onChangeText={(text) => {
                                        setComment(text);
                                        clearCommentError('comment');
                                    }}
                                    error={!!commentErrors.comment}
                                />
                                {commentErrors.comment && (
                                    <HelperText type="error" visible={true}>
                                        {commentErrors.comment}
                                    </HelperText>
                                )}

                                <Button
                                    mode="contained"
                                    loading={commentSubmitting}
                                    disabled={commentSubmitting}
                                    onPress={handleSubmitComment}
                                    style={styles.commentButton}
                                >
                                    Submit Comment
                                </Button>

                            </Card.Content>
                        </Card>
                    ) : null
                }

                <Card style={styles.info} mode="elevated">
                    {loading ? <ActivityIndicator style={styles.pageLoading} animating={true} size="large" /> : null}
                    <View style={styles.status}><Text style={{ backgroundColor: getStatusColor(orderDetail.state), ...styles.statusText }}>{orderDetail.stateText}</Text></View>
                    <Card.Content style={styles.content}>
                        <Text style={styles.title}>{orderDetail.title}</Text>
                        <Text style={styles.desc}>{orderDetail.description}</Text>
                        {
                            orderDetail.categoryText ? (
                                <View style={styles.flexStart}>
                                    <Chip mode='outlined' style={styles.categoryChip}>
                                        <Text style={styles.categoryChipText}>{orderDetail.categoryText}</Text>
                                    </Chip>
                                </View>
                            ) : null
                        }

                        {
                            orderDetail.images && orderDetail.images.length > 0 ? (
                                <>
                                    <Text style={styles.sectionTitle}>Photos</Text>
                                    <PhotoGrid
                                        photos={orderDetail.images}
                                        gridStyle={styles.photoGrid}
                                    />
                                </>
                            ) : null
                        }


                        <View style={styles.infoSection}>
                            <Text style={styles.label}>Planned Visit Date</Text>
                            <Text style={styles.labelValue}>{orderDetail.visitDate}</Text>
                        </View>
                        <View style={styles.infoSection}>
                            <Text style={styles.label}>Order Created At</Text>
                            <Text style={styles.labelValue}>{parseDate(orderDetail.createTime)}</Text>
                        </View>
                        {orderDetail.completeTime ? (
                            <View style={styles.infoSection}>
                                <Text style={styles.label}>Order Completed At</Text>
                                <Text style={styles.labelValue}>{parseDate(orderDetail.completeTime)}</Text>
                            </View>
                        ) : null}
                        {
                            !isWorker && orderDetail.comment && orderDetail.rating ? (
                                <View style={styles.infoSection}>
                                    <Text style={styles.label}>Feedback</Text>
                                    <View style={{ flexDirection: 'row' }}>
                                        {Array(5).fill(null).map((_, i) => {
                                            return (
                                                <IconButton
                                                    key={i}
                                                    icon={i < orderDetail.rating ? 'star' : 'star-outline'}
                                                    iconColor={i < orderDetail.rating ? '#FFD700' : '#ccc'}
                                                    size={30}
                                                    style={{ height: 30 }}
                                                />
                                            );
                                        })}
                                    </View>
                                    <Text style={styles.labelValue}>{orderDetail.comment}</Text>
                                </View>
                            ) : null
                        }
                        {
                            !isWorker && orderDetail.state == '1' ? (
                                <View style={styles.qrCodeContainer}>
                                    <QRCode
                                        value={JSON.stringify({ orderId: orderId })}
                                        size={150}
                                    />
                                    <Text style={styles.qrCodeText}>Show this QR code to worker</Text>
                                    <Text style={styles.qrCodeSubText}>(For service verification when worker arrive)</Text>
                                </View>
                            ) : null
                        }
                        {
                            !isWorker ? (
                                <>
                                    <View style={styles.workerSection}>
                                        <Text style={styles.workerSectionTitle}>Worker Info</Text>
                                        {orderDetail.worker ? (
                                            <View>
                                                <Text style={styles.workerName}>
                                                    {orderDetail.worker.firstName} {orderDetail.worker.lastName}
                                                </Text>
                                                <Text style={styles.workerEmail}>{orderDetail.worker.email}</Text>
                                                {orderDetail.worker.rating && (
                                                    <View style={styles.ratingContainer}>
                                                        <Text style={styles.ratingLabel}>Rating: </Text>
                                                        <View style={styles.starsContainer}>
                                                            {[...Array(5)].map((_, index) => (
                                                                <IconButton
                                                                    key={index}
                                                                    icon={index < orderDetail.worker?.rating! ? 'star' : 'star-outline'}
                                                                    iconColor={index < orderDetail.worker?.rating! ? '#FFD700' : '#ccc'}
                                                                    size={20}
                                                                    style={styles.ratingStar}
                                                                />
                                                            ))}
                                                        </View>
                                                    </View>
                                                )}
                                            </View>
                                        ) : (
                                            orderDetail.state != '-1' ? (
                                                <View>
                                                    <ActivityIndicator style={{ marginTop: 20, marginBottom: 20 }} size={36} animating={true} />
                                                    <Text>We are working hard to find the right worker for you, please be patient.</Text>

                                                </View>
                                            ) : (
                                                <Text>/</Text>
                                            )
                                        )}
                                    </View>
                                </>
                            ) : null
                        }

                    </Card.Content>
                </Card>

                <Card style={styles.card} mode="elevated">
                    <Card.Title title="Location Map" />
                    <Card.Content>
                        {orderDetail.latitude && orderDetail.longitude ? (
                            <View style={styles.mapContainer}>
                                <MapView
                                    style={styles.map}
                                    provider={PROVIDER_GOOGLE}
                                    region={region}
                                    showsUserLocation={true}
                                    showsMyLocationButton={true}
                                >
                                    {/* Order location marker */}
                                    <Marker
                                        coordinate={{
                                            latitude: orderDetail.latitude,
                                            longitude: orderDetail.longitude,
                                        }}
                                        title="Order Location"
                                        description={orderDetail.address || "Order address"}
                                        pinColor="red"
                                    />

                                    {/* Worker location marker (if worker has accepted order) */}
                                    {orderDetail.worker?.latitude && orderDetail.worker?.longitude && (
                                        <Marker
                                            coordinate={{
                                                latitude: orderDetail.worker.latitude,
                                                longitude: orderDetail.worker.longitude,
                                            }}
                                            title="Worker Location"
                                            description={`${orderDetail.worker.firstName} ${orderDetail.worker.lastName}`}
                                            pinColor="blue"
                                        />
                                    )}
                                </MapView>

                                {/* Address information */}
                                {orderDetail.address && (
                                    <View style={styles.addressInfo}>
                                        <Text style={styles.addressLabel}>Address:</Text>
                                        <Text style={styles.addressText}>{orderDetail.address}</Text>
                                    </View>
                                )}
                            </View>
                        ) : (
                            <Text>Location information not available</Text>
                        )}
                    </Card.Content>
                </Card>

                <Card style={styles.card} mode="elevated">
                    <Card.Title title="Timeline" />
                    <Card.Content>
                        {!!orderDetail.stateLogs ? orderDetail.stateLogs.map((item, index) => (
                            <View key={index} style={styles.timeline}>
                                <Icon source="clock-outline" size={30} />
                                <View style={styles.timelineContent}>
                                    <Text>{parseDate(item.createTime)}</Text>
                                    <Text>{item.description}</Text>
                                </View>
                            </View>
                        )) : null}
                    </Card.Content>
                </Card>
                <Portal>
                    <Modal visible={visible} onDismiss={hideModal} contentContainerStyle={styles.modal}>
                        {
                            isWorker ? (
                                <>
                                    <Text style={{ marginBottom: 16 }}>You can reject up to 3 orders in every 7 natural days. If you reject more than 3 orders, your account will be locked for 7 days. </Text>
                                    <Text>You will not receive new orders during these 7 days, but you must complete the orders that have been assigned to you, otherwise the lock period will be extended.</Text>
                                </>
                            ) : (
                                <>
                                    <Text>Are you going to cancel this order?</Text>
                                    <Text>You may no reopen once cancelled</Text>
                                </>
                            )
                        }
                        <View style={styles.btns}>
                            <Button loading={loading} disabled={loading} onPress={executeConfirmAction}>Confirm</Button>
                            <Button textColor='red' onPress={hideModal}>Close</Button>
                        </View>
                    </Modal>
                </Portal>

                {/* General confirmation modal */}
                <Portal>
                    <Modal visible={confirmModalVisible} onDismiss={hideConfirmModal} contentContainerStyle={styles.modal}>
                        <Text style={styles.confirmModalTitle}>{confirmModalTitle}</Text>
                        <Text style={styles.confirmModalMessage}>{confirmModalMessage}</Text>
                        <View style={styles.btns}>
                            <Button
                                loading={confirmModalLoading}
                                disabled={confirmModalLoading}
                                onPress={executeConfirmAction}
                                mode="contained"
                                style={styles.confirmButton}
                            >
                                Confirm
                            </Button>
                            <Button
                                textColor='red'
                                onPress={hideConfirmModal}
                                mode="outlined"
                                style={styles.cancelButton}
                            >
                                Cancel
                            </Button>
                        </View>
                    </Modal>
                </Portal>
            </ScrollView>
            <View style={styles.operation}>
                {
                    (!isWorker && CAN_ORDER_CANCEL(orderDetail.state)) ?
                        (<Button style={styles.mb16} textColor='#fff' buttonColor='red' onPress={() => showConfirmModal("Confirm Cancellation", "Are you sure you want to cancel this order? You may not be able to reopen it once cancelled.", onCancelOrder)}>Cancel Order</Button>)
                        : null
                }
                {
                    (!isWorker && CAN_ORDER_ACCEPT(orderDetail.state)) ?
                        (<Button style={styles.mb16} buttonColor='green' mode='contained' onPress={() => showConfirmModal("Confirm Quality Acceptance", "Are you sure you want to accept the quality of this order? This action cannot be undone.", onAcceptQuality)}>Quality Acceptance</Button>)
                        : null
                }
                {
                    (!isWorker && CAN_ORDER_ARGUE(orderDetail.state)) ?
                        (<Button style={styles.mb16} textColor='red' mode='outlined' onPress={() => showConfirmModal("Confirm Dispute", "Are you sure you want to raise a dispute for this order? After submitting your dispute, Home Fixer staff will contact you as soon as possible to handle the follow-up matters.", onRejectQuality)}>Raise a Dispute</Button>)
                        : null
                }
                {
                    isWorker && CAN_WORKER_ARRIVE(orderDetail.state) ?
                        (<Button onPress={() => navigation.navigate('qrScanner')} style={styles.mb16} buttonColor='#2E7D32' mode='contained' >I have arrived</Button>)
                        : null
                }
                {
                    isWorker && CAN_WORKER_REJECT(orderDetail.state) ?
                        (<Button style={styles.mb16} buttonColor='red' mode='contained' onPress={() => showConfirmModal("Confirm Rejection", "Are you sure you want to reject this order? You will not receive new orders during the lock period.", onRejectOrder)}>Reject Order</Button>)
                        : null
                }
                {
                    isWorker && CAN_WORKER_COMPLETE_ORDER(orderDetail.state) ?
                        (<Button loading={loading} disabled={loading} onPress={() => showConfirmModal("Confirm Completion", "Are you sure you want to mark this order as completed? This action cannot be undone.", handleComplete)} style={styles.mb16} buttonColor='green' mode='contained' >Work Completed</Button>)
                        : null
                }
            </View>
        </View>
    );
};

export default OrderDetail;
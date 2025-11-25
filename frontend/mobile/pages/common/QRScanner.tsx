import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Dimensions, StatusBar, SafeAreaView } from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';
import { apiWorkerArrive } from '../../apis/order';
import { DEFAULT_ERROR_MSG } from '../../utils';

const { width, height } = Dimensions.get('window');

const QRScanner = ({ navigation }: { navigation?: any }) => {
  const [scanned, setScanned] = useState(false);

  const handleArrive = (orderId: string) => {
    apiWorkerArrive(orderId).then(res => {
      Alert.alert('Success', 'Scan the code successfully! You have been marked as arrived.');
      navigation.goBack();
    }).catch(err => {
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
      setScanned(false);
    })
  }

  const onReadCode = (event: { nativeEvent: any; }) => {
    if (!scanned) {
      const str = event.nativeEvent?.codeStringValue;
      if (!!str) {
        try {
          const obj = JSON.parse(str);
          if (!obj.orderId) {
            Alert.alert('Wrong QR code')
          } else {
            setScanned(true);
            handleArrive(obj.orderId);
          }
        } catch (error) {
          Alert.alert('Unsupported QR code')
        }
      }
    }
  }
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* 相机视图 */}
      <Camera
        style={styles.camera}
        cameraType={CameraType.Back}   // 使用后置摄像头
        scanBarcode={true}             // 开启扫码
        onReadCode={(event) => { onReadCode(event) }}
      />

      {/* 扫码区域指示器 */}
      <View style={styles.overlay}>
        {/* 扫码框 */}
        <View style={styles.scanArea}>
          <View style={styles.scanFrame}>
            {/* 四个角的指示器 */}
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />

            {/* 扫描线动画 */}
            <View style={styles.scanLine} />
          </View>
        </View>

        {/* 底部提示 */}
        <View style={styles.bottomInfo}>
          <Text style={styles.scanTip}>
            Place the QR code in the box to scan
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    pointerEvents: 'none',
  },
  topBar: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#00ff00',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#00ff00',
    shadowColor: '#00ff00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  bottomInfo: {
    paddingHorizontal: 32,
    paddingBottom: 40,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scanTip: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
});

export default QRScanner;

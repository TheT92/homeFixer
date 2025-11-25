
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import { Button, useTheme, Switch, HelperText, TextInput, SegmentedButtons } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiLogin } from '../../apis/user';
import { apiWorkerLogin } from '../../apis/worker';
import { DEFAULT_ERROR_MSG, SUCCESS_MSG_LOGIN } from '../../utils';

const LoginScreen = ({ navigation }: { navigation: any }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isWorker, setIsWorker] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const { colors } = useTheme();

  // Validation functions
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = () => {
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    const func = isWorker ? apiWorkerLogin : apiLogin;
    func({ email: email.trim().toLowerCase(), password }).then(async res => {
      const { data } = res;
      if (data && data.data) {
        // 存储 Token 到 AsyncStorage
        await AsyncStorage.setItem('userToken', data.data);
        await AsyncStorage.setItem('isWorker', isWorker ? "1" : "0");
        Alert.alert('Success', SUCCESS_MSG_LOGIN);
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } else {
        throw new Error("Failed");
      }
    }).catch(err => {
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    }).finally(() => {
      setLoading(false);
    });
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Image style={styles.image} source={require('../../assets/logo.png')} />
      </View>

      <Text style={{ color: isWorker ? colors.secondary : colors.primary, ...styles.title }}>LOGIN</Text>

      <SegmentedButtons
        value={isWorker ? '1' : '0'}
        onValueChange={(value) => setIsWorker(value === '1')}
        buttons={[
          {
            value: '0',
            label: 'User Login',
            style: [
              styles.tabButton,
              !isWorker && { backgroundColor: colors.primary, borderRadius: 8 }, // 选中时背景色
            ],
            labelStyle: !isWorker && { color: '#fff' }, // 选中时字体色
          },
          {
            value: '1',
            label: 'Worker Login',
            style: [
              styles.tabButton,
              isWorker && { backgroundColor: colors.secondary, borderRadius: 8 },
            ],
            labelStyle: isWorker && { color: '#fff' },
          },
        ]}
        style={styles.segmentedButtons}
      />

      <TextInput
        style={[styles.input, errors.email ? styles.inputError : null]}
        placeholder="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError('email');
        }}
        error={!!errors.email}
      />
      <HelperText type="error" visible={!!errors.email}>
        {errors.email}
      </HelperText>

      <TextInput
        style={[styles.input, errors.password ? styles.inputError : null]}
        placeholder="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          clearError('password');
        }}
        secureTextEntry
        error={!!errors.password}
      />
      <HelperText type="error" visible={!!errors.password}>
        {errors.password}
      </HelperText>
      <Button mode="contained" loading={loading} disabled={loading} onPress={handleLogin} buttonColor={isWorker ? colors.secondary : colors.primary} style={styles.button}>
        Login
      </Button>

      <Text style={styles.info}>Not registered yet?</Text>
      <Button textColor={isWorker ? colors.secondary : colors.primary} mode="outlined" onPress={() => navigation.navigate('Signup')}>
        Register
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#fff'
  },
  logo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 8,
  },
  segmentedButtons: {
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  tabButton: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '400',
  },
  input: {
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#f44336',
  },
  button: {
    marginTop: 12,
    marginBottom: 12,
    borderRadius: 8,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  info: {
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
    color: '#666',
  },
});

export default LoginScreen; 
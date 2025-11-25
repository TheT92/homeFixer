import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import { Button, useTheme, Switch, HelperText, TextInput, SegmentedButtons } from 'react-native-paper';
import { apiSignup } from '../../apis/user';
import { apiWorkerSignup } from '../../apis/worker';
import { DEFAULT_ERROR_MSG, SUCCESS_MSG_REGISTER } from '../../utils';

const SignupScreen = ({ navigation }: { navigation: any }) => {
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isWorker, setIsWorker] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const { colors } = useTheme();

  // Validation functions
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const validateName = (name: string) => {
    return name.trim().length >= 2;
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // First Name validation
    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (!validateName(firstName)) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }

    // Last Name validation
    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (!validateName(lastName)) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Confirm Password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = () => {
    if (!validateForm()) {
      return;
    }
    setLoading(true);

    const signupData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password
    };

    const func = isWorker ? apiWorkerSignup : apiSignup;
    console.log('Signing up as:', isWorker ? 'Worker' : 'User');

    func(signupData).then(res => {
      const { data } = res;
      if (data && data.data) {
        Alert.alert('Success', SUCCESS_MSG_REGISTER);
        navigation.navigate('Login');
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
    <ScrollView style={styles.container}>
      <View style={styles.logo}>
        <Image style={styles.image} source={require('../../assets/logo.png')} />
      </View>
      <Text style={{ color: isWorker ? colors.secondary : colors.primary, ...styles.title }}>REGISTER</Text>
      <SegmentedButtons
        value={isWorker ? '1' : '0'}
        onValueChange={(value) => setIsWorker(value === '1')}
        buttons={[
          {
            value: '0',
            label: 'User Signup',
            style: [
              styles.tabButton,
              !isWorker && { backgroundColor: colors.primary, borderRadius: 8 }, // 选中时背景色
            ],
            labelStyle: !isWorker && { color: '#fff' }, // 选中时字体色
          },
          {
            value: '1',
            label: 'Worker Signup',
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
        style={[styles.input, errors.firstName ? styles.inputError : null]}
        placeholder="First Name"
        value={firstName}
        onChangeText={(text) => {
          setFirstName(text);
          clearError('firstName');
        }}
        autoCapitalize="words"
        error={!!errors.firstName}
      />
      <HelperText type="error" visible={!!errors.firstName}>
        {errors.firstName}
      </HelperText>

      <TextInput
        style={[styles.input, errors.lastName ? styles.inputError : null]}
        placeholder="Last Name"
        value={lastName}
        onChangeText={(text) => {
          setLastName(text);
          clearError('lastName');
        }}
        autoCapitalize="words"
        error={!!errors.lastName}
      />
      <HelperText type="error" visible={!!errors.lastName}>
        {errors.lastName}
      </HelperText>

      <TextInput
        style={[styles.input, errors.email ? styles.inputError : null]}
        placeholder="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError('email');
        }}
        keyboardType="email-address"
        autoCapitalize="none"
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

      <TextInput
        style={[styles.input, errors.confirmPassword ? styles.inputError : null]}
        placeholder="Confirm Password"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          clearError('confirmPassword');
        }}
        secureTextEntry
        error={!!errors.confirmPassword}
      />
      <HelperText type="error" visible={!!errors.confirmPassword}>
        {errors.confirmPassword}
      </HelperText>
      <Button mode='contained' loading={loading} disabled={loading} onPress={handleSignup} buttonColor={isWorker ? colors.secondary : colors.primary} style={styles.button}>
        Register
      </Button>

      <Text style={styles.info}>Got an account?</Text>
      <Button style={styles.login} textColor={isWorker ? colors.secondary : colors.primary} mode="outlined" onPress={() => navigation.goBack()}>
        Login
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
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
  title: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '400',
  },
  segmentedButtons: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  tabButton: {
    flex: 1,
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
  info: {
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
    color: '#666',
  },
  login: {
    marginBottom: 40,
  }
});

export default SignupScreen; 
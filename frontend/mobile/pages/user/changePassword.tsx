import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, HelperText, useTheme } from 'react-native-paper';
import { apiChangePassword } from '../../apis/user';
import { apiWorkerChangePassword } from '../../apis/worker';
import { DEFAULT_ERROR_MSG, SUCCESS_MSG_PASSWORD_CHANGED } from '../../utils';

const ChangePassword = () => {
  const { colors } = useTheme();
  const [isWorker, setIsWorker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    getUserRole();
  }, [])

  const getUserRole = async () => {
    const res = await AsyncStorage.getItem('isWorker');
    const a = res == '1';
    setIsWorker(a);
  }

  // Validation functions
  const validateCurrentPassword = (password: string) => {
    return password.length >= 1;
  };

  const validateNewPassword = (password: string) => {
    return password.length >= 6;
  };

  const validateConfirmPassword = (password: string, confirmPassword: string) => {
    return password === confirmPassword;
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    // Current password validation
    if (!currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    // New password validation
    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (!validateNewPassword(newPassword)) {
      newErrors.newPassword = 'New password must be at least 6 characters';
    }

    // Confirm password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (!validateConfirmPassword(newPassword, confirmPassword)) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Check if new password is different from current
    if (currentPassword && newPassword && currentPassword === newPassword) {
      newErrors.newPassword = 'New password must be different from current password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    
    try {
      const passwordData = {
        currentPassword: currentPassword,
        newPassword: newPassword
      };
      
      // 根据用户类型调用不同的API
      const apiFunc = isWorker ? apiWorkerChangePassword : apiChangePassword;
      const response = await apiFunc(passwordData);
      
      if (response.data && response.data.data) {
        Alert.alert('Success', SUCCESS_MSG_PASSWORD_CHANGED);
        
        // Clear form
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setErrors({});
      } else {
        throw new Error("Failed to change password");
      }
    } catch (err: any) {
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <View style={styles.container}>
      <TextInput 
        label="Current Password" 
        value={currentPassword} 
        onChangeText={(text) => {
          setCurrentPassword(text);
          clearError('currentPassword');
        }} 
        secureTextEntry 
        style={[styles.input, errors.currentPassword ? styles.inputError : null]}
        error={!!errors.currentPassword}
      />
      <HelperText type="error" visible={!!errors.currentPassword}>
        {errors.currentPassword}
      </HelperText>

      <TextInput 
        label="New Password" 
        value={newPassword} 
        onChangeText={(text) => {
          setNewPassword(text);
          clearError('newPassword');
        }} 
        secureTextEntry 
        style={[styles.input, errors.newPassword ? styles.inputError : null]}
        error={!!errors.newPassword}
      />
      <HelperText type="error" visible={!!errors.newPassword}>
        {errors.newPassword}
      </HelperText>

      <TextInput 
        label="Confirm New Password" 
        value={confirmPassword} 
        onChangeText={(text) => {
          setConfirmPassword(text);
          clearError('confirmPassword');
        }} 
        secureTextEntry 
        style={[styles.input, errors.confirmPassword ? styles.inputError : null]}
        error={!!errors.confirmPassword}
      />
      <HelperText type="error" visible={!!errors.confirmPassword}>
        {errors.confirmPassword}
      </HelperText>

      <Button buttonColor={isWorker ? colors.secondary : colors.primary} loading={loading} disabled={loading} mode="contained" onPress={handleChangePassword} style={styles.button}>
        Change Password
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
  input: {
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#f44336',
  },
  button: {
    marginTop: 24,
    borderRadius: 8,
  },
});

export default ChangePassword;

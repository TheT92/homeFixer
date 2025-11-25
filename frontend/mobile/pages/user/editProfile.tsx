import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { apiUpdateUserProfile } from '../../apis/user';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EditProfile = ({ navigation }: { navigation?: any }) => {
  const [loading, setLoading] = useState(false);
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    getUserInfo();
  }, []);

  const getUserInfo = async () => {
    const userInfoCache = await AsyncStorage.getItem('userInfo');
    if (userInfoCache) {
      const user = JSON.parse(userInfoCache);
      setLastName(user.lastName || '');
      setFirstName(user.firstName || '');
    }
  }

  // Validation functions
  const validateName = (name: string) => {
    return name.trim().length >= 2 && name.trim().length <= 50;
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // First Name validation
    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (!validateName(firstName)) {
      newErrors.firstName = 'First name must be between 2 and 50 characters';
    }

    // Last Name validation
    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (!validateName(lastName)) {
      newErrors.lastName = 'Last name must be between 2 and 50 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    
    const params = {
      lastName: lastName.trim(),
      firstName: firstName.trim()
    }

    apiUpdateUserProfile(params).then(async res => {
      const result = !!(res.data?.data)
      if (result) {
        console.log(result, 'Profile updated successfully')
        Alert.alert('Success', 'Profile updated successfully!');
        const userInfoCache = await AsyncStorage.getItem('userInfo');
        if (userInfoCache) {
          let userInfo = JSON.parse(userInfoCache);
          userInfo = { ...userInfo, ...params };
          await AsyncStorage.setItem('userInfo', JSON.stringify(userInfo));
        }
        navigation.goBack();
      } else {
        throw new Error("Update Failed");
      }
    }).catch(err => {
      console.log(err, 'Failed to update profile')
      Alert.alert("Error", err.response?.data?.message || 'Operation failed, please try again later')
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
      <ScrollView style={styles.content}>
        <TextInput
          label="First Name"
          value={firstName}
          onChangeText={(text) => {
            setFirstName(text);
            clearError('firstName');
          }}
          style={[styles.input, errors.firstName ? styles.inputError : null]}
          error={!!errors.firstName}
        />
        <HelperText type="error" visible={!!errors.firstName}>
          {errors.firstName}
        </HelperText>

        <TextInput
          label="Surname"
          value={lastName}
          onChangeText={(text) => {
            setLastName(text);
            clearError('lastName');
          }}
          style={[styles.input, errors.lastName ? styles.inputError : null]}
          error={!!errors.lastName}
        />
        <HelperText type="error" visible={!!errors.lastName}>
          {errors.lastName}
        </HelperText>
      </ScrollView>

      <Button loading={loading} disabled={loading} mode="contained" onPress={handleSave} style={styles.button}>
        Save Profile
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  input: {
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#f44336',
    borderWidth: 2,
  },
  button: {
    margin: 16,
    height: 48,
    borderRadius: 8,
  },
});

export default EditProfile;

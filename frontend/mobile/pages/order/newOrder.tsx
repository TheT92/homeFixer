import React, { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import DatePicker from 'react-native-date-picker';
import {
  TextInput,
  Button,
  useTheme,
  Text,
  TouchableRipple,
  RadioButton,
  Portal,
  Modal,
  HelperText
} from 'react-native-paper';
import { apiCreateOrder, apiGetOrderCategories } from '../../apis/order';
import { apiGetUserAddresses } from '../../apis/user';
import PhotoGrid from '../../components/PhotoGrid';
import { DEFAULT_ERROR_MSG } from '../../utils';

type OrderCategory = {
  id: number;
  name: string;
  delFlag: boolean;
};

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

type Photo = {
  uri: string;
  type: string;
  name: string;
};

const NewOrder = ({ navigation }: { navigation?: any }) => {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visitDate, setVisitDate] = useState(new Date(new Date().setDate(new Date().getDate() + 2)));
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [categories, setCategories] = useState<OrderCategory[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [photos, setPhotos] = useState<Photo[]>([]);

  // Validation functions
  const validateTitle = (title: string) => {
    return title.trim().length >= 3 && title.trim().length <= 100;
  };

  const validateDescription = (description: string) => {
    return description.trim().length >= 10 && description.trim().length <= 500;
  };

  const validateAddress = (address: string) => {
    return address.trim().length >= 5;
  };

  const validateDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  const validateCategories = (category: number | null) => {
    return category !== null;
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Title validation
    if (!title.trim()) {
      newErrors.title = 'Order name is required';
    } else if (!validateTitle(title)) {
      newErrors.title = 'Order name must be between 3 and 100 characters';
    }

    // Description validation
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    } else if (!validateDescription(description)) {
      newErrors.description = 'Description must be between 10 and 500 characters';
    }

    // Address validation
    if (!address.trim()) {
      newErrors.address = 'Address is required';
    } else if (!validateAddress(address)) {
      newErrors.address = 'Please enter a valid address (at least 5 characters)';
    }

    // Date validation
    if (!validateDate(visitDate)) {
      newErrors.visitDate = 'Visit date must be today or in the future';
    }

    // Categories validation
    if (!validateCategories(selectedCategory)) {
      newErrors.categories = 'Please select a category';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const selectCategory = (categoryId: number) => {
    setSelectedCategory(categoryId);
    // Clear category error when user selects one
    if (errors.categories) {
      setErrors(prev => ({ ...prev, categories: '' }));
    }
  };

  const handleAddPhoto = (photoAsset: any) => {
    // 处理从图片选择器返回的图片资源
    // Handle image resources returned from image picker
    const newPhoto: Photo = {
      uri: photoAsset?.uri || photoAsset?.path || `https://picsum.photos/200/200?random=${Date.now()}`,
      type: photoAsset?.type || 'image/jpeg',
      name: photoAsset?.fileName || `photo_${Date.now()}.jpg`
    };
    
    if (photos.length < 3) {
      setPhotos(prev => [...prev, newPhoto]);
    } else {
      Alert.alert('Maximum Photos', 'You can only upload up to 3 photos.');
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    // 只取日期部分，不包含时间
    // Only take the date part, excluding time
    const visitDateOnly = new Date(visitDate.getFullYear(), visitDate.getMonth(), visitDate.getDate() + 1);

    const orderData = {
      title: title.trim(),
      description: description.trim(),
      visitDate: visitDateOnly,
      address: address.trim(),
      houseNumber: houseNumber.trim(),
      latitude,
      longitude,
      categories: selectedCategory?.toString() || "",
      images: photos, // 将照片数组作为参数传递
      // Pass photo array as parameter
    };
    console.log('Submitting Order:', orderData);
    apiCreateOrder(orderData)
      .then(res => {
        if (!res.data?.data || isNaN(res.data?.data)) {
          throw new Error("Failed");
        } else {
          Alert.alert('Success', 'Order created successfully!');
          navigation.replace('orderDetail', { orderId: res.data?.data });
        }
      })
      .catch(err => {
        console.log(err, '111111111111111111111111')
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

  const getSelectedCategoryText = () => {
    if (selectedCategory === null) {
      return 'Select a category';
    }
    const category = categories.find(cat => cat.id === selectedCategory);
    return category ? category.name : 'Select a category';
  };

  const handleSelectAddress = (selectedAddress: Address) => {
    setAddress(selectedAddress.address);
    setHouseNumber(selectedAddress.houseNumber);
    setLatitude(selectedAddress.latitude);
    setLongitude(selectedAddress.longitude);
    setAddressModalVisible(false);
    // Clear address error when user selects one
    if (errors.address) {
      setErrors(prev => ({ ...prev, address: '' }));
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchAddresses();
      return () => {
        console.log('Leave page');
      };
    }, [])
  );

  useEffect(() => {
    apiGetOrderCategories().then(res => {
      const { data } = res;
      if (data && data.data) {
        setCategories(data.data);
      }
    }).catch(err => {
      console.log('Failed to get categories:', err);
    });
    
  }, []);

  const handleCreateAddress = () => {
    setAddressModalVisible(false);
    navigation?.navigate?.('addAddress');
  }

  const fetchAddresses = () => {
    apiGetUserAddresses().then(res => {
      const { data } = res;
      if (data && data.data) {
        setAddresses(data.data);
      }
    }).catch(err => {
      console.log('Failed to get addresses:', err);
    });
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <TextInput
          label="Order Name"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            clearError('title');
          }}
          style={[styles.input, errors.title ? styles.inputError : null]}
          error={!!errors.title}
        />
        <HelperText type="error" visible={!!errors.title}>
          {errors.title}
        </HelperText>

        <TextInput
          label="Description"
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            clearError('description');
          }}
          style={[styles.input, errors.description ? styles.inputError : null]}
          error={!!errors.description}
        />
        <HelperText type="error" visible={!!errors.description}>
          {errors.description}
        </HelperText>

        <Text style={styles.sectionTitle}>Photos (Max 3)</Text>
        <PhotoGrid
          photos={photos}
          showAddButton={true}
          onAddPhoto={handleAddPhoto}
          onRemovePhoto={handleRemovePhoto}
          gridStyle={styles.photoGrid}
          editable={true}
          maxPhotos={3}
        />
        <HelperText type="info" visible={true}>
          {photos.length}/3 photos selected
        </HelperText>

        <TouchableRipple onPress={() => setOpen(true)}>
          <View pointerEvents="none">
            <TextInput
              label="Visit Date"
              value={visitDate.toLocaleDateString()}
              style={[styles.input, errors.visitDate ? styles.inputError : null]}
              right={<TextInput.Icon icon="menu-down" />}
              error={!!errors.visitDate}
            />
          </View>
        </TouchableRipple>
        <HelperText type="error" visible={!!errors.visitDate}>
          {errors.visitDate}
        </HelperText>

        <DatePicker
          modal
          open={open}
          date={visitDate}
          onConfirm={(selectedDate) => {
            setOpen(false);
            setVisitDate(selectedDate);
            clearError('visitDate');
          }}
          onCancel={() => {
            setOpen(false);
          }}
          mode="date"
          minimumDate={new Date(new Date().setDate(new Date().getDate() + 2))}
          maximumDate={new Date(new Date().setMonth(new Date().getMonth() + 1))}
        />

        <TouchableRipple onPress={() => setDrawerVisible(true)}>
          <View pointerEvents="none">
            <TextInput
              label="Category"
              value={getSelectedCategoryText()}
              style={[styles.input, errors.categories ? styles.inputError : null]}
              editable={false}
              right={<TextInput.Icon icon="menu-down" />}
              error={!!errors.categories}
            />
          </View>
        </TouchableRipple>
        <HelperText type="error" visible={!!errors.categories}>
          {errors.categories}
        </HelperText>

        <TouchableRipple onPress={() => setAddressModalVisible(true)}>
          <View pointerEvents="none">
            <TextInput
              label="Address"
              value={address}
              style={[styles.input, errors.address ? styles.inputError : null]}
              editable={false}
              right={<TextInput.Icon icon="menu-down" />}
              error={!!errors.address}
            />
          </View>
        </TouchableRipple>
        <HelperText type="error" visible={!!errors.address}>
          {errors.address}
        </HelperText>

        <TextInput
          label="House Number (Optional)"
          value={houseNumber}
          onChangeText={setHouseNumber}
          style={styles.input}
        />
      </ScrollView>

      {/* Categories Modal */}
      <Portal>
        <Modal
          visible={drawerVisible}
          onDismiss={() => setDrawerVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <ScrollView style={styles.drawerContent}>
            <Text style={styles.drawerTitle}>Select Category</Text>
            {!!categories ? categories.map(category => (
              <TouchableRipple
                key={category.id}
                onPress={() => selectCategory(category.id)}
                style={styles.categoryItem}
              >
                <View style={styles.categoryRow}>
                  <RadioButton
                    value={category.id.toString()}
                    status={selectedCategory === category.id ? 'checked' : 'unchecked'}
                    onPress={() => selectCategory(category.id)}
                  />
                  <Text style={styles.categoryText}>{category.name}</Text>
                </View>
              </TouchableRipple>
            )) : null}
          </ScrollView>
          {/* Confirm button */}
          <View style={styles.confirmButtonContainer}>
            <Button
              mode="contained"
              onPress={() => setDrawerVisible(false)}
              style={styles.confirmButton}
              disabled={selectedCategory === null}
            >
              Confirm
            </Button>
          </View>
        </Modal>

        {/* Address Modal */}
        <Modal
          visible={addressModalVisible}
          onDismiss={() => setAddressModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <ScrollView style={styles.drawerContent}>
            <Text style={styles.drawerTitle}>Select Address</Text>
            {
              addresses && addresses.length > 0 ? (
                addresses.map(addr => (
                  <TouchableRipple
                    key={addr.id}
                    onPress={() => handleSelectAddress(addr)}
                    style={styles.categoryItem}
                  >
                    <View>
                      <Text style={styles.categoryText}>{addr.name}</Text>
                      <Text style={styles.categoryText}>{addr.address}</Text>
                    </View>
                  </TouchableRipple>
                ))
              ) : (
                <>
                  <Text style={{ fontSize: 16, marginBottom: 40 }}>No available address, please create address in 'User Center' first.</Text>
                  <Button mode='outlined' onPress={handleCreateAddress}>Go to create address</Button>
                </>
              )
            }
          </ScrollView>
        </Modal>
      </Portal>
      <Button loading={loading} disabled={loading} mode="contained" onPress={handleSubmit} style={styles.submitButton}>
        Create Order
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
    padding: 16,
  },
  input: {
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#f44336',
  },
  submitButton: {
    margin: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 12,
  },
  photoGrid: {
    marginBottom: 16,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    minHeight: '60%',
    maxHeight: '80%',
  },
  drawerContent: {
    flex: 1,
    padding: 16,
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  categoryItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 16,
    marginLeft: 8,
  },
  confirmButtonContainer: {
    marginTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  confirmButton: {
    borderRadius: 8,
  },
});

export default NewOrder;

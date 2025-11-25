import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, HelperText, useTheme } from 'react-native-paper';
import { apiGetWorkerOnlineState, apiUpdateWorkerProfile } from '../../apis/worker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EditWorkerProfile = ({ navigation }: { navigation?: any }) => {
    const { colors } = useTheme();
    const [loading, setLoading] = useState(false);
    const [lastName, setLastName] = useState('');
    const [firstName, setFirstName] = useState('');
    const [address, setAddress] = useState('');
    const [houseNumber, setHouseNumber] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        getUserInfo();
    }, []);

    const getUserInfo = async () => {
        const userInfoCache = await AsyncStorage.getItem('userInfo');
        if (userInfoCache) {
            const user = JSON.parse(userInfoCache);
            console.log(user, '---------------------------------------')
            setLastName(user.lastName || '');
            setFirstName(user.firstName || '');
            setAddress(user.address || '');
            setHouseNumber(user.houseNumber || '');
            setLatitude(user.latitude || '');
            setLongitude(user.longitude || '');
        }
    }

    // Validation functions
    const validateName = (name: string) => {
        return name.trim().length >= 2 && name.trim().length <= 50;
    };

    const validateAddress = (address: string) => {
        return address.trim().length >= 5;
    };

    const validateCoordinates = (lat: string, lng: string) => {
        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lng);
        return !isNaN(latNum) && !isNaN(lngNum) &&
            latNum >= -90 && latNum <= 90 &&
            lngNum >= -180 && lngNum <= 180;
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

        // Address validation
        if (!address.trim()) {
            newErrors.address = 'Address is required';
        } else if (!validateAddress(address)) {
            newErrors.address = 'Please enter a valid address (at least 5 characters)';
        }

        // Coordinates validation
        if (!latitude || !longitude) {
            newErrors.coordinates = 'Please select a location on the map';
        } else if (!validateCoordinates(latitude, longitude)) {
            newErrors.coordinates = 'Invalid coordinates. Please reselect location.';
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
            firstName: firstName.trim(),
            address: address.trim(),
            houseNumber: houseNumber.trim(),
            latitude,
            longitude
        }
        let isOnline = true;
        apiGetWorkerOnlineState().then((res) => {
            isOnline = !!(res.data?.data)
            if (isOnline) {
                setLoading(false);
                return Alert.alert('Warning', 'Please put yourself offline before modifying your profile');
            }
        }).finally(() => {
            if (isOnline) return;
            apiUpdateWorkerProfile(params).then(async res => {
                const result = !!(res.data?.data)
                if (result) {
                    console.log(result, '00000000000000000000000000000000000')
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
                console.log(err, '111111111111111111111111111111111111111111111')
                Alert.alert("Error", err.response?.data?.message || 'Operation failed, please try again later')
            }).finally(() => {
                setLoading(false);
            });
        })
    };

    const clearError = (field: string) => {
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleOpenMap = () => {
        navigation.navigate('mapScreen', {
            onSelectAddress: (selectedAddress: string) => {
                const obj = JSON.parse(selectedAddress);
                console.log(obj);
                const { title, description, latitude: lat, longitude: lng } = { ...obj }
                setAddress(description.endsWith(title) ? description : `${description}, ${title}`);
                setLatitude(lat);
                setLongitude(lng);

                // Clear coordinate error when user selects location
                if (errors.coordinates) {
                    setErrors(prev => ({ ...prev, coordinates: '' }));
                }
            },
        });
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

                <Text style={styles.label}>Where do you want to pick up your order from?</Text>
                <TouchableOpacity onPress={handleOpenMap}>
                    <TextInput
                        label="Address"
                        value={address}
                        style={[styles.input, styles.addressInput, errors.address ? styles.inputError : null]}
                        error={!!errors.address}
                        multiline={true}
                        numberOfLines={4}
                        editable={false}
                        placeholder="Please select location from map below"
                    />
                </TouchableOpacity>
                <Button
                    onPress={handleOpenMap}
                    mode='outlined'
                    style={styles.mapButton}
                    icon="map-marker"
                >
                    Find on Map
                </Button>
                <HelperText type="error" visible={!!errors.address}>
                    {errors.address}
                </HelperText>

                <TextInput
                    label="House Number (Optional)"
                    value={houseNumber}
                    onChangeText={setHouseNumber}
                    style={styles.input}
                />

                {errors.coordinates && (
                    <HelperText type="error" visible={true}>
                        {errors.coordinates}
                    </HelperText>
                )}
            </ScrollView>

            <Button buttonColor={colors.secondary} loading={loading} disabled={loading} mode="contained" onPress={handleSave} style={styles.button}>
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
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 12,
        marginTop: 8,
    },
    mapButton: {
        marginTop: 16,
        borderRadius: 8,
    },
    addressInput: {
        height: 120,
        textAlignVertical: 'top',
    },
    button: {
        margin: 16,
        borderRadius: 8,
    },
});

export default EditWorkerProfile;

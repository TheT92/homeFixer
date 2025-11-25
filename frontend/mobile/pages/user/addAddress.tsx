import React, { useState } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { apiCreateAddress } from '../../apis/user';
import { DEFAULT_ERROR_MSG } from '../../utils';

const AddAddress = ({ navigation }: { navigation?: any }) => {
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [houseNumber, setHouseNumber] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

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

        // Name validation
        if (!name.trim()) {
            newErrors.name = 'Address name is required';
        } else if (!validateName(name)) {
            newErrors.name = 'Address name must be between 2 and 50 characters';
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
            name: name.trim(),
            address: address.trim(),
            houseNumber: houseNumber.trim(),
            latitude,
            longitude
        }

        apiCreateAddress(params).then(res => {
            const { data } = res;
            if (data && data.data) {
                console.log(data.data, '00000000000000000000000000000000000')
                Alert.alert('Success', 'Address created successfully!');
                navigation.goBack();
            } else {
                throw new Error("Failed");
            }
        }).catch(err => {
            console.log(err, '111111111111111111111111111111111111111111111')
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
            <TextInput
                label="Address Name"
                value={name}
                onChangeText={(text) => {
                    setName(text);
                    clearError('name');
                }}
                style={[styles.input, errors.name ? styles.inputError : null]}
                error={!!errors.name}
            />
            <HelperText type="error" visible={!!errors.name}>
                {errors.name}
            </HelperText>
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

            <Button loading={loading} disabled={loading} mode="contained" onPress={handleSave} style={styles.button}>
                Save Address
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
        backgroundColor: '#fff',
        marginBottom: 16,
    },
    addressInput: {
        height: 120,
        textAlignVertical: 'top',
    },
    inputError: {
        borderColor: '#f44336',
    },
    mapButton: {
        marginBottom: 16,
        borderRadius: 8,
    },
    button: {
        marginTop: 32,
        borderRadius: 8,
    },
});

export default AddAddress;

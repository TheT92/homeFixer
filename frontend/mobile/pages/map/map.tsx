import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, Alert, PermissionsAndroid, Platform, TextInput, FlatList, BackHandler } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker, Region } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { useIsFocused } from '@react-navigation/native';

interface UserLocation {
    latitude: number;
    longitude: number;
    title: string;
    description: string;
}

interface SearchedLocation {
    latitude: number;
    longitude: number;
    title: string;
    description: string;
}

interface SearchResult {
    id: string;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
}

const MapScreen = ({ navigation, route }: { navigation?: any, route?: any }) => {
    const isFocused = useIsFocused();

    const { onSelectAddress } = { ...route.params };

    const [region, setRegion] = useState<Region>({
        latitude: 53.349805,
        longitude: -6.26031,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
    const [searchedLocation, setSearchedLocation] = useState<SearchedLocation | null>(null);
    const [searchText, setSearchText] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [showResults, setShowResults] = useState(false);
    const [userCountry, setUserCountry] = useState<string>('');
    const mapRef = useRef<MapView>(null);

    const requestLocationPermission = async () => {
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission',
                        message: 'This app needs access to your location to show it on the map.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            }
        } catch (error) {
            console.log('Permission request error:', error);
            return false;
        }
    };

    const getCurrentLocation = async () => {
        try {
            const hasPermission = await requestLocationPermission();

            if (!hasPermission) {
                Alert.alert('Permission Denied', 'Location permission is required to get your current location.');
                return;
            }

            Alert.alert('Getting Location', 'Please wait while we get your current location...');

            Geolocation.getCurrentPosition(
                (position) => {
                    try {
                        console.log('Location obtained:', position);
                        const { latitude, longitude } = position.coords;

                        // 更新用户位置状态
                        setUserLocation({
                            latitude,
                            longitude,
                            title: 'My Location',
                            description: 'You are here'
                        });

                        // 创建新的region对象，用于地图跳转
                        const newRegion: Region = {
                            latitude,
                            longitude,
                            latitudeDelta: 0.01,
                            longitudeDelta: 0.01,
                        };

                        // 更新地图区域，触发跳转
                        setRegion(newRegion);

                        // 使用animateToRegion方法平滑跳转到当前位置
                        if (mapRef.current) {
                            mapRef.current.animateToRegion(newRegion, 1000);
                        }

                        Alert.alert('Success', 'Your location has been updated on the map!');
                    } catch (error) {
                        console.log('Error processing location:', error);
                        Alert.alert('Error', 'Failed to process location data.');
                    }
                },
                (error) => {
                    console.log('Error getting location:', error);
                    Alert.alert('Location Error', 'Could not get your location. Please try again.');
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 10000,
                }
            );
        } catch (error) {
            console.log('Location error:', error);
            Alert.alert('Error', 'An error occurred while getting your location.');
        }
    };

    const searchLocation = async () => {
        if (!searchText.trim()) {
            Alert.alert('Error', 'Please enter a location to search.');
            return;
        }

        try {
            const apiKey = 'YourApiKey';
            const encodedQuery = encodeURIComponent(searchText);
            const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodedQuery}&key=${apiKey}&region=ie&language=en`;

            console.log('Searching with Google Places API:', url);

            const response = await fetch(url);
            const data = await response.json();

            console.log('Google Places API response:', data);

            if (data.status === 'OK' && data.results && data.results.length > 0) {
                const results: SearchResult[] = !!data.results ? data.results.map((place: any, index: number) => ({
                    id: `${index}-${place.place_id}`,
                    title: place.name,
                    description: place.formatted_address,
                    latitude: place.geometry.location.lat,
                    longitude: place.geometry.location.lng,
                })) : [];

                setSearchResults(results);
                setShowResults(true);
            } else {
                setSearchResults([]);
                setShowResults(false);
                Alert.alert('Not Found', 'Location not found. Please try a different search term.');
            }
        } catch (error) {
            console.log('Search error:', error);
            Alert.alert('Error', 'Failed to search for location. Please try again.');
        }
    };

    const selectLocation = async (result: SearchResult) => {
        try {
            setSearchedLocation({
                latitude: result.latitude,
                longitude: result.longitude,
                title: result.title,
                description: result.description
            });

            const newRegion: Region = {
                latitude: result.latitude,
                longitude: result.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            };

            setRegion(newRegion);

            if (mapRef.current) {
                mapRef.current.animateToRegion(newRegion, 1000);
            }

            setShowResults(false);
            setSearchText(result.title);

            const s = JSON.stringify(result);
            if (s.length > 0 && typeof onSelectAddress === 'function') {
                onSelectAddress(s);
                if (navigation && navigation.canGoBack()) {
                    navigation.goBack();
                }
            }

        } catch (error) {
            console.error('Error in selectLocation:', error);
            Alert.alert('Error', 'Failed to select location. Please try again.');
        }
    };

    // 解析地址组件的辅助函数
    const parseAddressComponents = (addressComponents: any[]) => {
        const addressInfo: any = {};

        addressComponents.forEach((component: any) => {
            const types = component.types;
            const value = component.long_name;

            if (types.includes('street_number')) {
                addressInfo.streetNumber = value;
            } else if (types.includes('route')) {
                addressInfo.streetName = value;
            } else if (types.includes('sublocality')) {
                addressInfo.sublocality = value;
            } else if (types.includes('locality')) {
                addressInfo.city = value;
            } else if (types.includes('administrative_area_level_1')) {
                addressInfo.county = value;
            } else if (types.includes('administrative_area_level_2')) {
                addressInfo.administrativeArea2 = value;
            } else if (types.includes('postal_code')) {
                addressInfo.postalCode = value;
            } else if (types.includes('country')) {
                addressInfo.country = value;
            }
        });

        return addressInfo;
    };

    const renderSearchResult = ({ item }: { item: SearchResult }) => (
        <TouchableOpacity
            style={styles.searchResultItem}
            onPress={() => selectLocation(item)}
        >
            <Text style={styles.searchResultTitle}>{item.title}</Text>
            <Text style={styles.searchResultDescription} numberOfLines={2}>
                {item.description}
            </Text>
        </TouchableOpacity>
    );

    useEffect(() => {
        return () => {
            // 清理地图引用
            if (mapRef.current) {
                mapRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                // 在返回前手动处理地图卸载
                if (mapRef.current) {
                    mapRef.current.animateToRegion({
                        latitude: 0,
                        longitude: 0,
                        latitudeDelta: 0,
                        longitudeDelta: 0,
                    }, 1);
                }
                return false; // 让导航继续处理返回
            }
        );

        return () => {
            backHandler.remove();
            // 其他清理逻辑
            if (mapRef.current) {
                // 可以尝试重置地图状态
                mapRef.current = null;
            }
        };
    }, []);

    return (
        <View style={styles.container}>
            {
                isFocused && (
                    <MapView
                        ref={mapRef}
                        style={styles.map}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={region}
                        showsUserLocation={true}
                        showsMyLocationButton={false}
                    >
                        {userLocation && (
                            <Marker
                                coordinate={{
                                    latitude: userLocation.latitude,
                                    longitude: userLocation.longitude,
                                }}
                                title={userLocation.title}
                                description={userLocation.description}
                                pinColor="blue"
                            />
                        )}
                        {searchedLocation && (
                            <Marker
                                coordinate={{
                                    latitude: searchedLocation.latitude,
                                    longitude: searchedLocation.longitude,
                                }}
                                title={searchedLocation.title}
                                description={searchedLocation.description}
                                pinColor="red"
                            />
                        )}
                    </MapView>
                )
            }


            {/* 搜索框 */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search for a place or EIR Code..."
                        value={searchText}
                        onChangeText={setSearchText}
                        onSubmitEditing={searchLocation}
                        returnKeyType="search"
                        onFocus={() => setShowResults(false)}
                    />
                    <TouchableOpacity
                        style={styles.searchButton}
                        onPress={searchLocation}
                    >
                        <Text style={styles.searchButtonText}>Search</Text>
                    </TouchableOpacity>
                </View>

                {/* 搜索结果下拉列表 */}
                {showResults && searchResults.length > 0 && (
                    <View style={styles.searchResultsContainer}>
                        <FlatList
                            data={searchResults}
                            renderItem={renderSearchResult}
                            keyExtractor={(item) => item.id}
                            style={styles.searchResultsList}
                            keyboardShouldPersistTaps="handled"
                        />
                    </View>
                )}
            </View>

            {/* 定位按钮 */}
            {/* <TouchableOpacity
                style={styles.locationButton}
                onPress={getCurrentLocation}
            >
                <Text style={styles.buttonText}>Get My Location</Text>
            </TouchableOpacity> */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    searchContainer: {
        position: 'absolute',
        top: 10,
        left: 20,
        right: 20,
        zIndex: 1,
    },
    searchInputContainer: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    searchInput: {
        flex: 1,
        height: 50,
        fontSize: 16,
        paddingHorizontal: 15,
        borderTopLeftRadius: 8,
        borderBottomLeftRadius: 8,
    },
    searchButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderTopRightRadius: 8,
        borderBottomRightRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    searchResultsContainer: {
        backgroundColor: 'white',
        borderRadius: 8,
        marginTop: 5,
        maxHeight: 200,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    searchResultsList: {
        borderRadius: 8,
    },
    searchResultItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    searchResultTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    searchResultDescription: {
        fontSize: 14,
        color: '#666',
        lineHeight: 18,
    },
    locationButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: '#007AFF',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});

export default MapScreen;
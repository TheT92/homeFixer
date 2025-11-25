import React, { useState } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, Dimensions, Alert, Platform } from 'react-native';
import { Icon } from 'react-native-paper';
import PhotoPreviewModal from './PhotoPreviewModal';
import { launchImageLibrary, ImagePickerResponse, MediaType, PhotoQuality } from 'react-native-image-picker';
import { BASE_URL } from '../constants';

interface PhotoGridProps {
  photos: any[];
  maxPhotos?: number;
  onPhotoPress?: (index: number) => void;
  onAddPhoto?: (asset: any) => void;
  onRemovePhoto?: (index: number) => void;
  showAddButton?: boolean;
  gridStyle?: any;
  editable?: boolean;
}

const { width } = Dimensions.get('window');
const PHOTO_SIZE = (width - 80) / 3; // 3-column layout, 16px margins on left and right, 8px spacing in between

const PhotoGrid: React.FC<PhotoGridProps> = ({
  photos = [],
  maxPhotos = 3,
  onPhotoPress,
  onAddPhoto,
  onRemovePhoto,
  showAddButton = false,
  gridStyle,
  editable = false
}) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const displayPhotos = photos.slice(0, maxPhotos);
  const canAddMore = showAddButton && photos.length < maxPhotos;

  const handlePhotoPress = (index: number) => {
    setSelectedPhotoIndex(index);
    setPreviewVisible(true);
    onPhotoPress?.(index);
  };

  const handleAddPhoto = () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Maximum Photos', `You can only upload up to ${maxPhotos} photos.`);
      return;
    }

    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: false,
      maxHeight: 1024,
      maxWidth: 1024,
      quality: 0.8 as PhotoQuality,
      selectionLimit: 1,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        Alert.alert('Error', 'Failed to select image. Please try again.');
      } else if (response.assets && response.assets.length > 0) {
        const selectedAsset = response.assets[0];
        if (selectedAsset && onAddPhoto) {
          onAddPhoto(selectedAsset);
        }
      }
    });
  };

  const handleRemovePhoto = (index: number) => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => onRemovePhoto?.(index) }
      ]
    );
  };

  const getImageSource = (photo: any) => {
    if (typeof photo === 'string') {
      // If it's a relative path (starting with /), concatenate BASE_URL
      if (photo.startsWith('/')) {
        const fullUrl = `${BASE_URL}${photo}`;
        return { uri: fullUrl };
      } else {
        // If it's a complete network URL, use directly
        return { uri: photo };
      }
    } else if (photo && photo.uri) {
      // Object containing uri property (e.g., returned from image picker)
      return { uri: photo.uri };
    } else if (photo && photo.path) {
      // Object containing path property
      return { uri: photo.path };
    } else {
      // Local resource (result of require())
      return photo;
    }
  };

  const renderPhoto = (photo: any, index: number) => (
    <TouchableOpacity
      key={index}
      style={styles.photoContainer}
      onPress={() => handlePhotoPress(index)}
      activeOpacity={0.8}
    >
      <Image
        source={getImageSource(photo)}
        style={styles.photo}
        resizeMode="cover"
      />
      <View style={styles.photoOverlay}>
        <Icon source="magnify" size={20} color="#fff" />
      </View>
      {editable && onRemovePhoto && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemovePhoto(index)}
          activeOpacity={0.8}
        >
          <Icon source="close-circle" size={24} color="#ff4444" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderAddButton = () => (
    <TouchableOpacity
      style={[styles.photoContainer, styles.addButton]}
      onPress={handleAddPhoto}
      activeOpacity={0.8}
    >
      <Icon source="plus" size={30} color="#999" />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, gridStyle]}>
      {!!displayPhotos ? displayPhotos.map((photo, index) => renderPhoto(photo, index)) : null}
      {canAddMore && renderAddButton()}

      <PhotoPreviewModal
        visible={previewVisible}
        onDismiss={() => setPreviewVisible(false)}
        photos={displayPhotos}
        initialIndex={selectedPhotoIndex}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoContainer: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderColor: '#999',
    borderWidth: 1,
    borderRadius: 8,
  },
  photoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0,
  },
  addButton: {
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
  },
});

export default PhotoGrid;

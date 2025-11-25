import React from 'react';
import { View, StyleSheet, Image, Dimensions, ScrollView } from 'react-native';
import { Portal, Modal, IconButton, Text } from 'react-native-paper';
import { BASE_URL } from '../constants';

interface PhotoPreviewModalProps {
  visible: boolean;
  onDismiss: () => void;
  photos: any[];
  initialIndex?: number;
}

const { width, height } = Dimensions.get('window');

const PhotoPreviewModal: React.FC<PhotoPreviewModalProps> = ({
  visible,
  onDismiss,
  photos,
  initialIndex = 0
}) => {
  // Handle image source, support local resources and network URLs
  const getImageSource = (photo: any) => {
    if (typeof photo === 'string') {
      // If it's a relative path (starting with /), concatenate BASE_URL
      if (photo.startsWith('/')) {
        return { uri: `${BASE_URL}${photo}` };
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

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Photo Preview</Text>
          <IconButton
            icon="close"
            size={24}
            onPress={onDismiss}
            iconColor="#fff"
          />
        </View>
        
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {!!photos ? photos.map((photo, index) => (
            <View key={index} style={styles.photoContainer}>
              <Image
                source={getImageSource(photo)}
                style={styles.photo}
                resizeMode="contain"
              />
            </View>
          )) : null}
        </ScrollView>
        
        <View style={styles.footer}>
          <Text style={styles.counter}>
            {initialIndex + 1} / {photos.length}
          </Text>
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: '#000',
    margin: 0,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
  },
  photoContainer: {
    width: width,
    height: height - 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: width - 32,
    height: height - 200,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  counter: {
    color: '#fff',
    fontSize: 16,
  },
});

export default PhotoPreviewModal;




















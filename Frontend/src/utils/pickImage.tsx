import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

async function launchCamera(includeBase64: boolean): Promise<ImagePicker.ImagePickerAsset | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Camera permission is required to capture a plant photo.');
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    base64: includeBase64,
  });
  if (result.canceled || !result.assets?.length) return null;
  return result.assets[0];
}

async function launchGallery(includeBase64: boolean): Promise<ImagePicker.ImagePickerAsset | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Photo library permission is required to choose a plant photo.');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    base64: includeBase64,
  });
  if (result.canceled || !result.assets?.length) return null;
  return result.assets[0];
}

export function promptAndPickImage({
  includeBase64 = false,
}: { includeBase64?: boolean } = {}): Promise<ImagePicker.ImagePickerAsset | null> {
  return new Promise((resolve, reject) => {
    Alert.alert(
      'Select Plant Image',
      'Choose how you want to add a crop photo',
      [
        {
          text: 'Take Photo',
          onPress: async () => {
            try {
              resolve(await launchCamera(includeBase64));
            } catch (err) {
              reject(err);
            }
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: async () => {
            try {
              resolve(await launchGallery(includeBase64));
            } catch (err) {
              reject(err);
            }
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => resolve(null),
        },
      ],
      { cancelable: true }
    );
  });
}

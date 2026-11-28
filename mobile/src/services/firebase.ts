import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

function requiredFirebaseSetting(
  value: string | undefined,
  settingName: string
): string {
  if (!value || value.startsWith('replace_with_')) {
    throw new Error(
      `Thiếu ${settingName}. Sao chép mobile/.env.example thành mobile/.env.local và điền cấu hình Firebase.`
    );
  }
  return value;
}

const firebaseConfig = {
  apiKey: requiredFirebaseSetting(
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    'EXPO_PUBLIC_FIREBASE_API_KEY'
  ),
  authDomain: requiredFirebaseSetting(
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'
  ),
  projectId: requiredFirebaseSetting(
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    'EXPO_PUBLIC_FIREBASE_PROJECT_ID'
  ),
  appId: requiredFirebaseSetting(
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    'EXPO_PUBLIC_FIREBASE_APP_ID'
  ),
};

const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirebaseAuth() {
  if (Platform.OS === 'web') {
    return getAuth(firebaseApp);
  }

  try {
    return initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'auth/already-initialized'
    ) {
      return getAuth(firebaseApp);
    }

    throw error;
  }
}

export const firebaseAuth = createFirebaseAuth();
export const firestore = getFirestore(firebaseApp);

import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FirebaseError } from 'firebase/app';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import RootNavigator from './src/navigation/RootNavigator';
import { theme } from './src/constants/theme';
import { useUserStore } from './src/store/useUserStore';
import { firebaseAuth } from './src/services/firebase';
import { subscribeToLearnerCloud } from './src/services/learnerCloudSync';
import AuthScreen from './src/screens/AuthScreen';

export default function App() {
  const hydrationStatus = useUserStore((state) => state.hydrationStatus);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {hydrationStatus === 'loading' ? (
        <StartupMessage message="Đang tải tiến độ học tập..." />
      ) : hydrationStatus === 'error' ? (
        <StartupFailure
          message="Không thể tải dữ liệu học tập. Hãy kiểm tra bộ nhớ thiết bị rồi thử lại."
          onRetry={() => {
            void useUserStore.persist.rehydrate();
          }}
        />
      ) : (
        <FirebaseSession />
      )}
    </SafeAreaProvider>
  );
}

function FirebaseSession() {
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = React.useState(true);
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [authRetryKey, setAuthRetryKey] = React.useState(0);

  React.useEffect(() => {
    setIsAuthLoading(true);
    setAuthError(null);
    return onAuthStateChanged(
      firebaseAuth,
      (user) => {
        setFirebaseUser(user);
        setIsAuthLoading(false);
      },
      (error) => {
        console.error('[Firebase Auth] Unable to restore the session:', error);
        setAuthError(
          error instanceof FirebaseError
            ? error.message
            : 'Không thể khôi phục phiên đăng nhập.'
        );
        setIsAuthLoading(false);
      }
    );
  }, [authRetryKey]);

  if (isAuthLoading) {
    return <StartupMessage message="Đang kiểm tra phiên đăng nhập..." />;
  }
  if (authError) {
    return (
      <StartupFailure
        message={authError}
        onRetry={() => setAuthRetryKey((key) => key + 1)}
      />
    );
  }
  if (!firebaseUser) {
    return <AuthScreen />;
  }

  return <SignedInApp key={firebaseUser.uid} user={firebaseUser} />;
}

function SignedInApp({ user }: { user: FirebaseUser }) {
  const syncStatus = useUserStore((state) => state.cloudSyncStatus);
  const syncError = useUserStore((state) => state.cloudSyncError);
  const [retryKey, setRetryKey] = React.useState(0);

  React.useEffect(
    () => subscribeToLearnerCloud(user),
    [user.uid, retryKey]
  );

  if (syncStatus === 'loading' || syncStatus === 'offline') {
    return <StartupMessage message="Đang kết nối Firebase để kiểm tra tiến độ học..." />;
  }
  if (syncStatus === 'error') {
    return (
      <StartupFailure
        message={syncError || 'Không thể đồng bộ dữ liệu học tập.'}
        onRetry={() => setRetryKey((key) => key + 1)}
      />
    );
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

function StartupMessage({ message }: { message: string }) {
  return (
    <View style={styles.startupContainer}>
      <ActivityIndicator color={theme.colors.primary} />
      <Text style={styles.startupText}>{message}</Text>
    </View>
  );
}

function StartupFailure({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <View style={styles.startupContainer}>
      <Text style={styles.startupTitle}>Không thể khởi tạo LixiLearn</Text>
      <Text accessibilityRole="alert" style={styles.startupText}>
        {message}
      </Text>
      <TouchableOpacity accessibilityRole="button" style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>Thử lại</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  startupContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: theme.colors.background,
  },
  startupTitle: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  startupText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
  },
  retryButtonText: {
    color: theme.colors.surface,
    fontWeight: '700',
  },
});

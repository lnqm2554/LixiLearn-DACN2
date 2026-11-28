import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { firebaseAuth } from '../services/firebase';
import { useUserStore } from '../store/useUserStore';
import { theme } from '../constants/theme';
import { getAuthErrorCode, getAuthErrorMessage } from '../utils/authErrors';

type AuthMode = 'signIn' | 'signUp';

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);

  const handleSubmit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();
    if (!normalizedEmail || !password || (mode === 'signUp' && !normalizedName)) {
      setErrorMessage('Vui lòng nhập đầy đủ thông tin.');
      setNotice(null);
      return;
    }
    if (mode === 'signUp' && password.length < 6) {
      setErrorMessage('Mật khẩu cần có ít nhất 6 ký tự.');
      setNotice(null);
      return;
    }
    if (isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);
    setNotice(null);
    try {
      if (mode === 'signUp') {
        const credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          normalizedEmail,
          password
        );
        useUserStore.setState((state) => ({
          user: {
            ...state.user,
            id: credential.user.uid,
            name: normalizedName,
            email: normalizedEmail,
          },
        }));
        try {
          await updateProfile(credential.user, { displayName: normalizedName });
        } catch (error) {
          console.warn(
            `[Firebase Auth] Account created; display name update failed (${getAuthErrorCode(error) ?? 'unknown'}).`
          );
        }
      } else {
        await signInWithEmailAndPassword(firebaseAuth, normalizedEmail, password);
      }
    } catch (error) {
      console.error(
        `[Firebase Auth] ${mode} failed (${getAuthErrorCode(error) ?? 'unknown'}).`
      );
      setErrorMessage(getAuthErrorMessage(error, mode));
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setErrorMessage('Nhập email để nhận liên kết đặt lại mật khẩu.');
      setNotice(null);
      return;
    }

    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);
    setNotice(null);
    try {
      await sendPasswordResetEmail(firebaseAuth, normalizedEmail);
      setNotice('Đã gửi email đặt lại mật khẩu. Hãy kiểm tra hộp thư của bạn.');
    } catch (error) {
      console.error(
        `[Firebase Auth] password reset failed (${getAuthErrorCode(error) ?? 'unknown'}).`
      );
      setErrorMessage(getAuthErrorMessage(error, 'passwordReset'));
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.brand}>LixiLearn ☕</Text>
          <Text style={styles.title}>
            {mode === 'signIn' ? 'Chào mừng bạn trở lại' : 'Tạo tài khoản học tập'}
          </Text>
          <Text style={styles.description}>
            Tiến độ học của bạn sẽ được đồng bộ riêng theo tài khoản.
          </Text>

          <View style={styles.modeSwitch}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                setMode('signIn');
                setErrorMessage(null);
                setNotice(null);
              }}
              style={[styles.modeButton, mode === 'signIn' && styles.modeButtonActive]}
            >
              <Text style={[styles.modeText, mode === 'signIn' && styles.modeTextActive]}>
                Đăng nhập
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                setMode('signUp');
                setErrorMessage(null);
                setNotice(null);
              }}
              style={[styles.modeButton, mode === 'signUp' && styles.modeButtonActive]}
            >
              <Text style={[styles.modeText, mode === 'signUp' && styles.modeTextActive]}>
                Tạo tài khoản
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'signUp' && (
            <View style={styles.field}>
              <Text style={styles.label}>Tên hiển thị</Text>
              <TextInput
                accessibilityLabel="Tên hiển thị"
                autoCapitalize="words"
                autoComplete="name"
                onChangeText={(value) => {
                  setName(value);
                  setErrorMessage(null);
                }}
                placeholder="Tên của bạn"
                placeholderTextColor={theme.colors.textMuted}
                style={styles.input}
                value={name}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              accessibilityLabel="Email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              keyboardType="email-address"
              onChangeText={(value) => {
                setEmail(value);
                setErrorMessage(null);
                setNotice(null);
              }}
              placeholder="ban@example.com"
              placeholderTextColor={theme.colors.textMuted}
              style={styles.input}
              value={email}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mật khẩu</Text>
            <TextInput
              accessibilityLabel="Mật khẩu"
              autoCapitalize="none"
              autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
              onChangeText={(value) => {
                setPassword(value);
                setErrorMessage(null);
                setNotice(null);
              }}
              onSubmitEditing={() => void handleSubmit()}
              placeholder="Ít nhất 6 ký tự"
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry
              style={styles.input}
              value={password}
            />
          </View>

          {errorMessage && (
            <Text accessibilityRole="alert" style={styles.error}>
              {errorMessage}
            </Text>
          )}
          {notice && <Text style={styles.notice}>{notice}</Text>}

          <TouchableOpacity
            accessibilityRole="button"
            disabled={isSubmitting}
            onPress={() => void handleSubmit()}
            style={[styles.submitButton, isSubmitting && styles.disabledButton]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={theme.colors.surface} />
            ) : (
              <Text style={styles.submitText}>
                {mode === 'signIn' ? 'Đăng nhập' : 'Tạo tài khoản'}
              </Text>
            )}
          </TouchableOpacity>

          {mode === 'signIn' && (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={() => void handlePasswordReset()}
              style={styles.resetButton}
            >
              <Text style={styles.resetText}>Quên mật khẩu?</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    padding: 24,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  brand: {
    color: theme.colors.primary,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 10,
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  modeSwitch: {
    flexDirection: 'row',
    padding: 4,
    marginTop: 22,
    marginBottom: 8,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.background,
  },
  modeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  modeButtonActive: {
    backgroundColor: theme.colors.surface,
  },
  modeText: {
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  modeTextActive: {
    color: theme.colors.primary,
  },
  field: {
    marginTop: 14,
  },
  label: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.surface,
  },
  error: {
    color: theme.colors.againText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },
  notice: {
    color: theme.colors.goodText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },
  submitButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
  },
  disabledButton: {
    opacity: 0.65,
  },
  submitText: {
    color: theme.colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  resetButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  resetText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
});

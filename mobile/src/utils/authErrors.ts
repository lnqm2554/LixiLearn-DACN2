export type AuthErrorContext =
  | 'signIn'
  | 'signUp'
  | 'passwordReset';

const fallbackMessages: Record<AuthErrorContext, string> = {
  signIn: 'Không thể đăng nhập lúc này. Hãy thử lại sau.',
  signUp: 'Không thể tạo tài khoản lúc này. Hãy thử lại sau.',
  passwordReset: 'Không thể gửi email đặt lại mật khẩu lúc này.',
};

const messagesByCode: Record<string, string> = {
  'auth/email-already-in-use':
    'Email này đã được đăng ký. Hãy đăng nhập thay vì tạo tài khoản mới.',
  'auth/invalid-email': 'Địa chỉ email chưa hợp lệ.',
  'auth/missing-email': 'Vui lòng nhập địa chỉ email.',
  'auth/missing-password': 'Vui lòng nhập mật khẩu.',
  'auth/invalid-credential': 'Email hoặc mật khẩu chưa chính xác.',
  'auth/wrong-password': 'Email hoặc mật khẩu chưa chính xác.',
  'auth/user-not-found': 'Email hoặc mật khẩu chưa chính xác.',
  'auth/user-disabled': 'Tài khoản này đã bị vô hiệu hóa.',
  'auth/weak-password': 'Mật khẩu cần có ít nhất 6 ký tự.',
  'auth/too-many-requests': 'Bạn thử quá nhiều lần. Hãy đợi một lúc rồi thử lại.',
  'auth/network-request-failed':
    'Không thể kết nối Firebase. Kiểm tra mạng rồi thử lại.',
  'auth/operation-not-allowed':
    'Phương thức Email/Password chưa được bật trong Firebase.',
  'auth/invalid-api-key':
    'Cấu hình Firebase không hợp lệ. Kiểm tra API key trong mobile/.env.local.',
  'auth/app-not-authorized':
    'Ứng dụng chưa được Firebase cho phép. Kiểm tra cấu hình project.',
  'auth/unauthorized-domain':
    'Tên miền hiện tại chưa được thêm vào danh sách Authorized domains của Firebase.',
  'auth/quota-exceeded':
    'Firebase đã vượt hạn mức yêu cầu. Hãy đợi rồi thử lại.',
};

export function getAuthErrorCode(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return null;
  }
  return typeof error.code === 'string' ? error.code : null;
}

export function getAuthErrorMessage(
  error: unknown,
  context: AuthErrorContext
): string {
  const code = getAuthErrorCode(error);
  if (!code) return fallbackMessages[context];

  const knownMessage = messagesByCode[code];
  if (knownMessage) return knownMessage;

  return `${fallbackMessages[context]} (Mã lỗi: ${code})`;
}

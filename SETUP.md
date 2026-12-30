# Hướng dẫn cài đặt và chạy LixiLearn

Hướng dẫn này dành cho người vừa clone hoặc pull repository trên Windows. Không cần cài Python trên máy nếu chỉ chạy ứng dụng; AI service chạy trong Docker.

## 1. Yêu cầu

- Git
- Node.js LTS và npm
- Docker Desktop đang chạy
- Android có ứng dụng Expo Go (hoặc dùng Android Emulator/Web)
- Internet lần đầu chạy AI service để tải mô hình Faster-Whisper

## 2. Lấy mã nguồn

Mở PowerShell:

```powershell
git clone https://github.com/lnqm2554/LixiLearn-DACN2.git
cd LixiLearn-DACN2
```

Nếu đã clone repository trước đó:

```powershell
git pull
```

## 3. Cấu hình Firebase

Ứng dụng dùng Firebase Authentication và Cloud Firestore để đăng nhập, đồng bộ tiến độ và lưu bảng xếp hạng. Cấu hình mẫu nằm trong `mobile/.env.example`; mỗi máy cần tự tạo `mobile/.env.local`:

```powershell
Copy-Item mobile\.env.example mobile\.env.local
notepad mobile\.env.local
```

Điền `EXPO_PUBLIC_FIREBASE_API_KEY` và `EXPO_PUBLIC_FIREBASE_APP_ID` bằng cấu hình **Web app** trong Firebase Console của project `lixilearn-dacn2-vku`. Giữ nguyên `AUTH_DOMAIN` và `PROJECT_ID` nếu được cấp quyền dùng project hiện tại.

Nếu không có quyền truy cập Firebase project hoặc Web app config, cần nhờ quản trị viên project cấp quyền/chia sẻ cấu hình phù hợp hoặc thiết lập Firebase project riêng. Đăng ký tài khoản trong app **không** tự tạo hay thay thế cấu hình Firebase.

> Firebase Web API key là cấu hình client được đóng gói trong app, không phải mật khẩu quản trị. Không đưa service-account JSON, private key, mật khẩu hoặc file `.env.local` lên GitHub. Không dùng tài khoản Firebase Console của người khác.

## 4. Cài dependencies mobile

```powershell
Set-Location mobile
npm ci
Set-Location ..
```

## 5. Khởi chạy AI service

Đảm bảo Docker Desktop đã mở, sau đó tại thư mục gốc repository:

```powershell
docker compose up -d --build ai-service
docker compose ps ai-service
```

Đợi trạng thái container là `healthy`. Kiểm tra API:

```powershell
Invoke-RestMethod http://localhost:8000/
```

AI service cung cấp API dự đoán và nhận dạng transcript. Mô hình nhận dạng tiếng Anh được tải ở lần đầu sử dụng luyện nói và lưu trong Docker volume `whisper-model-cache`; lần tải đầu cần Internet và có thể mất vài phút.

## 6. Chạy ứng dụng

### Android thật với Expo Go

Điện thoại và máy tính phải cùng Wi-Fi. Lấy IPv4 của máy tính:

```powershell
ipconfig
```

Tìm địa chỉ IPv4 của adapter Wi-Fi (ví dụ `192.168.1.25`), rồi mở `mobile\.env.local` và đặt:

```dotenv
EXPO_PUBLIC_AI_SERVICE_URL=http://192.168.1.25:8000
```

Thay địa chỉ ví dụ bằng IP thật của máy tính. Nếu sửa `.env.local` trong lúc Expo đang chạy, dừng Metro bằng `Ctrl+C` rồi khởi động lại để nạp cấu hình mới.

Khởi chạy Expo:

```powershell
Set-Location mobile
npx expo start --go --lan
```

Mở Expo Go trên Android → **Scan QR code** → quét QR hiển thị trong terminal/trình duyệt Expo. Giữ Metro chạy trong lúc dùng app; máy tính không được sleep và điện thoại cần ở cùng Wi-Fi. Nếu IP LAN đổi, cập nhật URL AI trong `.env.local`, khởi động lại Expo và quét QR mới.

### Android Emulator

Android Emulator truy cập máy host qua `10.0.2.2`. Có thể để `EXPO_PUBLIC_AI_SERVICE_URL` được comment trong `.env.local`; app sẽ dùng mặc định này.

### Web

```powershell
Set-Location mobile
npm run web
```

Trên web, AI service mặc định ở `http://localhost:8000`.

## 7. Tài khoản đăng nhập

Trong màn hình đăng nhập của app, chọn đăng ký và tự tạo tài khoản bằng email cùng mật khẩu của mình. Không có username/mật khẩu dùng chung được lưu trong repository. Người dùng cuối không cần tài khoản Firebase Console. Nếu Firebase Auth từ chối đăng ký hoặc đăng nhập, xác nhận project đã bật **Email/Password** và cấu hình Firebase trong `.env.local` thuộc đúng project.

## 8. Lệnh hữu ích

Từ thư mục gốc:

```powershell
# Trạng thái service
docker compose ps

# Log AI service
docker compose logs -f ai-service

# Dừng AI service
docker compose stop ai-service

# Chạy kiểm thử mobile
Set-Location mobile
npm test
npx tsc --noEmit
```

## 9. Xử lý lỗi thường gặp

- **Expo Go không kết nối được:** kiểm tra cùng Wi-Fi, Metro còn chạy, IP hiện tại bằng `ipconfig`, và thử quét QR mới.
- **Không kết nối được AI service:** kiểm tra `docker compose ps`, mở `http://localhost:8000/` trên máy tính, đặt đúng IP Wi-Fi trong `EXPO_PUBLIC_AI_SERVICE_URL`, rồi khởi động lại Metro.
- **Điện thoại không truy cập được cổng 8000/8091:** cho phép Docker/Node.js qua Windows Firewall trên mạng Private; kiểm tra router không bật client/AP isolation.
- **Đăng nhập/đồng bộ Firebase lỗi:** kiểm tra hai giá trị `API_KEY`/`APP_ID`, quyền project và Email/Password provider trong Firebase Authentication.
- **Lần luyện nói đầu chậm hoặc lỗi:** cần Internet để tải mô hình; giữ Docker chạy và thử lại sau khi hoàn tất tải.
- **Micro hoặc giọng đọc không hoạt động:** cấp quyền microphone cho Expo Go; nếu thiếu giọng tiếng Anh, cài dữ liệu English trong cài đặt Text-to-speech của Android.

Tiến độ học được lưu cục bộ và đồng bộ Firebase sau khi đăng nhập. Tài liệu hướng dẫn chi tiết hơn về kiến trúc và Firebase nằm trong [README.md](./README.md).

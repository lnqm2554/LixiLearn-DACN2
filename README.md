# LixiLearn

LixiLearn là ứng dụng học tiếng Anh đa nền tảng cho đồ án DACN2, kết hợp flashcard theo chủ đề, lịch ôn SM-2, gợi ý học từ dịch vụ Random Forest (FastAPI), luyện nói qua nhận dạng giọng nói và gamification.

## Yêu cầu

- Node.js tương thích với Expo SDK 58
- Python 3.11 nếu chạy AI tests hoặc huấn luyện model trực tiếp ngoài Docker
- Docker Desktop để chạy AI service
- Thiết bị hoặc máy ảo Android/iOS để kiểm tra nhận dạng giọng nói native

## Khởi chạy AI service

Từ thư mục gốc:

```powershell
docker compose up -d ai-service
docker compose ps
docker compose logs -f ai-service
```

AI service mặc định chạy tại `http://localhost:8000`; trạng thái container hiển thị `healthy` khi endpoint gốc phản hồi. Tài liệu OpenAPI ở `/docs`. Model, dataset và báo cáo huấn luyện nằm trong `ai-service/`.

### Cấu hình triển khai AI service

Compose mặc định dành cho phát triển: bật `--reload`, mount source code và cho phép CORS wildcard (không cho phép credentials), để hoạt động với các cổng Expo localhost thay đổi. Nếu container đã chạy từ cấu hình CORS cũ, tạo lại để áp dụng cấu hình hiện tại:

```powershell
docker compose up -d --force-recreate ai-service
```

Khi triển khai AI service độc lập, chỉ định chính xác origin của web app; không dùng wildcard:

```powershell
$env:AI_ALLOWED_ORIGINS = "https://app.example.com"
docker compose -f docker-compose.prod.yml up --build -d
docker compose -f docker-compose.prod.yml ps
```

Compose triển khai không mount source và không bật `--reload`; container chạy read-only, bỏ Linux capabilities và chặn privilege escalation. `AI_ALLOWED_ORIGINS` là cấu hình bắt buộc. HTTPS, reverse proxy, domain, secrets và nơi triển khai vẫn cần được cấu hình theo hạ tầng thực tế.

## Khởi chạy ứng dụng mobile

Tạo cấu hình Firebase local trước khi chạy lần đầu:

```powershell
cd mobile
Copy-Item .env.example .env.local
# Điền API_KEY và APP_ID của Firebase Web app trong .env.local
```

Sau đó khởi chạy ứng dụng:

```powershell
npm install
npx expo start
```

Web mặc định dùng `http://localhost:8000`; Android Emulator dùng `http://10.0.2.2:8000`. Khi dùng thiết bị thật hoặc một địa chỉ service khác, đặt `EXPO_PUBLIC_AI_SERVICE_URL` trong `mobile/.env.local`. Ví dụ điện thoại và máy phát triển cùng Wi-Fi:

```dotenv
EXPO_PUBLIC_AI_SERVICE_URL=http://192.168.1.20:8000
```

Biến `EXPO_PUBLIC_` sẽ được đóng gói công khai vào ứng dụng — không đặt secret ở đây. iOS cần cấu hình URL tường minh.

### Nhận dạng giọng nói native

App dùng `expo-speech-recognition` để nhận dạng lời nói thật. Tab Luyện nói hỗ trợ luyện một từ trong kho flashcard hoặc luyện 3 câu mẫu; transcript nhiều từ được so khớp theo phép sửa từ (thêm, xóa, thay thế), bỏ qua khác biệt viết hoa và dấu câu. Đây vẫn là chấm độ khớp văn bản, chưa phân tích âm vị. Đây là native module, **không có trong Expo Go**. Sau khi cài dependencies, tạo development build:

```powershell
npx expo run:android
# Trên macOS có Xcode:
npx expo run:ios
```

Nhận dạng phụ thuộc quyền thiết bị và dịch vụ speech recognition có sẵn trên nền tảng. Điểm hiện tại so khớp transcript với từ hoặc cả câu mục tiêu, chưa phân tích âm vị từ tín hiệu âm thanh.

## Kiểm tra tự động

GitHub Actions chạy mobile tests, TypeScript, web export và AI service unit tests trên mỗi push/pull request. Có thể chạy cục bộ:

```powershell
cd mobile
npm ci
npm test
npx tsc --noEmit
npx expo export --platform web
cd ..\ai-service
python -m unittest discover -s tests -v
```

## Các bước cần phối hợp thủ công

### Firebase

- Project `lixilearn-dacn2-vku`; Email/Password đã bật. Android/iOS đã đăng ký với ID `vn.edu.vku.lixilearn`.
- Firestore Standard mặc định ở `asia-southeast1` (Singapore). Mỗi người dùng lưu một tài liệu `users/{uid}` gồm hồ sơ và tiến độ; bản cài cũ được chuyển lên cloud khi tài khoản đăng nhập lần đầu nếu tài liệu cloud chưa tồn tại.
- Bảng xếp hạng dùng collection `leaderboard/{uid}`: người dùng đã đăng nhập đọc được điểm công khai; mỗi tài khoản chỉ ghi hồ sơ xếp hạng của chính mình. Tài liệu bảng hạng chỉ chứa tên hiển thị, XP tuần, XP tích lũy, streak và tuần tính điểm — không chứa email.
- Ứng dụng tự cập nhật điểm của tài khoản lên Firestore khi đăng nhập và khi tiến độ thay đổi; bảng tuần/toàn khóa lắng nghe cập nhật realtime. Không có dữ liệu người học giả lập: bảng sẽ có ít người cho đến khi các thành viên tạo tài khoản và học. Điểm hiện do client gửi nên phù hợp đồ án/demo, chưa chống sửa điểm có chủ ý như một backend production.
- Rules ở `firestore.rules`, composite index ở `firestore.indexes.json`. Cấu hình deploy nằm trong `.firebaserc` và `firebase.json`; sau khi chỉnh rules/index, đăng nhập Firebase CLI rồi chạy `firebase deploy --only firestore:rules,firestore:indexes --project lixilearn-dacn2-vku`.
- Firebase đã nối vào app; cấu hình SDK cục bộ nằm trong `mobile/.env.local` (đã bị Git bỏ qua). Khi clone repo mới, sao chép `.env.example` thành `.env.local` rồi điền `API_KEY` và `APP_ID` từ cấu hình Web app trong Firebase Console.

Firebase client config được đóng gói công khai trong ứng dụng; **không đưa service-account JSON/private key hoặc mật khẩu vào repo**. Không dùng biến `EXPO_PUBLIC_` cho secret.

### Kiểm thử Firebase và Android thật

1. Cài Android Studio/Android SDK và driver thiết bị; bật USB debugging hoặc dùng emulator.
2. Từ `mobile/`, tạo/chạy development build bằng `npx expo run:android --device`.
3. Tạo tài khoản Email/Password; đăng xuất/đăng nhập lại và kiểm tra tên, XP, streak, thẻ SM-2 được giữ nguyên.
4. Thử tài khoản thứ hai: tài khoản mới không được nhận tiến độ của tài khoản đầu. Kiểm tra hai tài liệu `users/{uid}` và điểm tương ứng trong `leaderboard/{uid}` trên Firebase Console → Firestore.
5. Học/ôn vài thẻ bằng mỗi tài khoản; mở tab **Bảng vàng** ở hai phiên để xác nhận XP tuần/toàn khóa cập nhật realtime và thứ hạng thay đổi.
6. Cho phép microphone và thử nhận dạng giọng nói. Để gọi AI service trên điện thoại thật, đặt `EXPO_PUBLIC_AI_SERVICE_URL` trong `mobile/.env.local` thành IP LAN của máy phát triển (không dùng `localhost`).

Expo Go không chứa native speech-recognition module. iOS native build cần macOS và Xcode; môi trường Windows hiện tại chỉ tự kiểm tra được web/Android. Nhận dạng còn phụ thuộc dịch vụ ngôn ngữ có trên thiết bị; điểm hiện tại chỉ so khớp transcript, chưa chấm âm vị.

Kho học có 93 flashcard thuộc bốn chủ đề; khi cập nhật ứng dụng, thẻ mới được bổ sung vào tài khoản cũ mà không reset lịch SM-2 đã học. Tiến độ được cache bằng AsyncStorage và đồng bộ với Firestore. App đợi xác nhận dữ liệu cloud trước khi mở màn hình học để tránh ghi đè nhầm bằng cache cũ; cần mạng khi khởi tạo phiên. Bảng xếp hạng lấy điểm thật từ tài khoản LixiLearn đã tham gia, không tự sinh học viên mẫu. Random Forest vẫn huấn luyện trên dữ liệu mô phỏng; các metric không đại diện cho hiệu năng trên người học thật.

## Cấu trúc hiện tại

```text
ai-service/       FastAPI prediction service, training scripts, generated data/model
mobile/src/
  navigation/     React Navigation tabs
  screens/        Home, study, grammar reference, speaking, live leaderboard, profile
  constants/      Topic definitions, 90+ curated flashcards, 13 English tenses
  services/       AI REST client, Firebase Auth/Firestore sync and leaderboard
  store/          Persisted Zustand learner state
  utils/          SM-2, speech-text evaluation, study recommendations, streaks
server/src/       Dành cho backend tương lai; hiện chưa có triển khai
```

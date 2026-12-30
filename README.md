# LixiLearn

LixiLearn là ứng dụng học tiếng Anh đa nền tảng xây dựng bằng React Native và Expo SDK 58. Ứng dụng kết hợp học từ theo phiên ngắn, ôn tập lặp lại ngắt quãng, luyện nói và theo dõi tiến độ. Firebase Authentication/Firestore quản lý tài khoản và dữ liệu cloud; AI service FastAPI cung cấp gợi ý học và nhận dạng transcript.

> **Mới clone repository?** Làm theo [hướng dẫn cài đặt và khởi chạy](./SETUP.md) để cấu hình Firebase, Docker và Expo Go.

## Chức năng

- **Học từ vựng:** hơn 90 flashcard thuộc bốn chủ đề IT, giao tiếp hàng ngày, học thuật và môi trường làm việc.
- **Ôn tập SRS:** thuật toán SuperMemo SM-2 điều chỉnh lịch ôn theo câu trả lời; tiến độ được lưu cục bộ và đồng bộ theo tài khoản.
- **Gợi ý học bằng AI:** Random Forest đưa ra gợi ý ôn ngay, học theo lịch hoặc thử thách. Mô hình hiện được huấn luyện trên dữ liệu mô phỏng; metric chưa đại diện cho người học thật.
- **Luyện nói:** ghi âm trong Expo Go bằng `expo-audio`, nhận transcript qua Faster-Whisper chạy trên AI service của dự án. Luyện từ và luyện câu có cấu hình giải mã riêng; luyện câu có 40 câu mẫu, chia theo bốn chủ đề. Chấm theo độ khớp văn bản, chưa phân tích âm vị.
- **Tra cứu ngữ pháp:** 13 thì tiếng Anh và bài trắc nghiệm.
- **Gamification:** XP, streak và bảng xếp hạng theo tuần/toàn thời gian.
- **Tài khoản và đồng bộ:** Firebase Email/Password Auth, hồ sơ/tiến độ riêng tư theo UID và leaderboard realtime.

## Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Ứng dụng | React Native, Expo SDK 58, TypeScript, React Navigation |
| State và lưu cục bộ | Zustand, AsyncStorage |
| Firebase | Firebase Authentication, Cloud Firestore |
| AI API | Python 3.11, FastAPI, scikit-learn, Faster-Whisper |
| Chạy AI service | Docker, Docker Compose |

Repository hiện **không có backend Node.js/Express hoặc database MongoDB**. FastAPI là service AI; Firebase là dịch vụ cloud lưu tài khoản, tiến độ và bảng xếp hạng. Dữ liệu trong Firestore được phân quyền theo Firebase UID, không cần cấu hình database username/password trong ứng dụng.

## Chạy nhanh

Các bước chi tiết, yêu cầu cấu hình Firebase và khắc phục lỗi nằm trong [SETUP.md](./SETUP.md). Tóm tắt Windows/PowerShell:

1. Cài Git, Node.js LTS, Docker Desktop và Expo Go trên Android.
2. Tạo `mobile/.env.local` từ `mobile/.env.example`, điền Firebase Web app API key và App ID. Không commit file `.env.local`.
3. Từ thư mục gốc:

   ```powershell
   docker compose up -d --build ai-service
   docker compose ps ai-service
   ```

4. Cài dependencies:

   ```powershell
   Set-Location mobile
   npm ci
   ```

5. Nếu dùng điện thoại thật, đặt `EXPO_PUBLIC_AI_SERVICE_URL` trong `mobile/.env.local` thành `http://<IPv4-máy-tính>:8000` (xem IPv4 bằng `ipconfig`). Điện thoại và máy tính cần cùng Wi-Fi. Khởi chạy Expo rồi quét QR:

   ```powershell
   npx expo start --go --lan
   ```

AI service chạy tại `http://localhost:8000`; trạng thái được kiểm tra tại `/`, tài liệu OpenAPI ở `/docs`. Lần nhận dạng giọng nói đầu tiên cần Internet để tải model Faster-Whisper; model được giữ trong Docker volume `whisper-model-cache`.

### Expo Go, Emulator và Web

- **Android thật:** chạy `npx expo start --go --lan`, mở Expo Go và quét QR được tạo cho phiên Metro hiện tại. QR không phải mã cố định trong README: cần Metro đang chạy; QR/link sẽ đổi nếu địa chỉ IP hoặc cổng đổi.
- **Android Emulator:** nếu không đặt `EXPO_PUBLIC_AI_SERVICE_URL`, app dùng `http://10.0.2.2:8000`.
- **Web:** chạy `npm run web` từ `mobile/`; mặc định AI service dùng `http://localhost:8000`.
- **iOS:** Expo hỗ trợ nền tảng iOS; cần cấu hình URL AI service có thể truy cập từ thiết bị. Việc chạy trên iOS thật chưa được xác minh trong môi trường phát triển Windows này.

## Hướng dẫn sử dụng (User manual)

### Tài khoản và mật khẩu

Không có username/password dùng chung được lưu trong repo hoặc cần cung cấp khi cài. Người học tự chọn **Đăng ký** trong app và tạo tài khoản bằng email, mật khẩu của mình; dùng thông tin đó để đăng nhập lần sau. Người dùng cuối không cần tài khoản Firebase Console.

Firebase Web app API key và App ID là cấu hình client để kết nối project, không phải thông tin đăng nhập quản trị. Quản trị viên Firebase cần cung cấp config phù hợp hoặc cấp quyền vào Firebase Console cho người vận hành. Không chia sẻ service-account JSON/private key. Nếu dùng project Firebase khác, cần cấu hình Auth Email/Password, Firestore, rules và indexes cho project đó.

### Dữ liệu và database

- Firebase project hiện được cấu hình là `lixilearn-dacn2-vku`; Firestore ở `asia-southeast1`.
- Collection `users/{uid}` lưu hồ sơ và tiến độ của chính người dùng đăng nhập.
- Collection `leaderboard/{uid}` lưu tên hiển thị và thống kê XP/streak; không lưu email. Người dùng đăng nhập đọc được leaderboard, mỗi tài khoản chỉ được ghi entry có UID của mình.
- Dữ liệu học được cache cục bộ bằng AsyncStorage; khi đăng nhập, app đồng bộ tiến độ với Firestore.
- Xem dữ liệu trên Firebase Console → Firestore Database. Rules và indexes nằm trong `firestore.rules` và `firestore.indexes.json`.
- Điểm leaderboard hiện do client gửi, phù hợp demo/đồ án nhưng chưa chống sửa điểm có chủ ý như hệ thống production.

### Luồng sử dụng

1. Đăng ký hoặc đăng nhập.
2. Ở trang chủ, bắt đầu học; trong **Góc học**, chọn chủ đề/lọc thẻ, lật flashcard rồi tự đánh giá để cập nhật lịch SRS.
3. Mở **Tra cứu** để xem ngữ pháp và làm quiz.
4. Trong **Luyện nói**, chọn luyện từ hoặc luyện câu. Với luyện câu, chọn một trong bốn chủ đề rồi chọn câu; cấp quyền microphone, ghi âm và dừng để gửi transcript. Cần AI service đang chạy và điện thoại truy cập được URL đã cấu hình.
5. Xem XP/streak trong hồ sơ và bảng xếp hạng. XP được cộng cho các hoạt động học theo quy tắc trong app; luyện nói nhận +20 XP nếu transcript khớp tối thiểu 70%.

## AI service và cấu hình

Compose phát triển bật reload, mount mã nguồn và dùng CORS wildcard không credentials:

```powershell
docker compose up -d --build ai-service
docker compose ps ai-service
docker compose logs -f ai-service
```

Nếu cần áp dụng lại cấu hình container:

```powershell
docker compose up -d --force-recreate ai-service
```

Endpoint luyện nói `POST /transcribe` nhận audio, mode và nội dung mục tiêu. Luyện từ dùng target làm prompt/hotword, beam search sâu hơn và tắt VAD để giữ âm ngắn; luyện câu giữ cách xử lý transcript nhiều từ. Audio được xử lý trong container của dự án, file tạm bị xóa sau xử lý và giới hạn upload là 10 MB.

Khi triển khai service production, đặt origin allowlist cụ thể; không dùng wildcard:

```powershell
$env:AI_ALLOWED_ORIGINS = "https://app.example.com"
docker compose -f docker-compose.prod.yml up --build -d
```

Compose production không bật reload, chạy container read-only, bỏ Linux capabilities và yêu cầu `AI_ALLOWED_ORIGINS`. HTTPS, reverse proxy, domain, giám sát và nơi lưu secret cần được cấu hình riêng cho hạ tầng thực tế.

### Biến môi trường

| Biến | Nơi cấu hình | Mục đích |
| --- | --- | --- |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | `mobile/.env.local` | Firebase Web app API key |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` | `mobile/.env.local` | Firebase Auth domain |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID` | `mobile/.env.local` | Firebase project ID |
| `EXPO_PUBLIC_FIREBASE_APP_ID` | `mobile/.env.local` | Firebase Web app ID |
| `EXPO_PUBLIC_AI_SERVICE_URL` | `mobile/.env.local` | URL AI service; đặt IP LAN khi dùng điện thoại thật |
| `WHISPER_MODEL` | file `.env` cạnh `docker-compose.yml` (tùy chọn) | Tên model Whisper; mặc định `tiny.en` |
| `AI_ALLOWED_ORIGINS` | môi trường triển khai production | Danh sách origin web được phép; bắt buộc với Compose production |

Giá trị Firebase mặc định cho project hiện tại có sẵn trong `mobile/.env.example`; khi dùng Firebase project khác, thay cả các giá trị Firebase bằng cấu hình Web app của project đó. Không đặt secret vào biến `EXPO_PUBLIC_` vì chúng được đóng gói vào ứng dụng.

## Kiểm thử

CI kiểm tra mobile tests, TypeScript, web export và AI service tests. Chạy cục bộ:

```powershell
Set-Location mobile
npm ci
npm test
npx tsc --noEmit
npx expo export --platform web
Set-Location ..\ai-service
python -m unittest discover -s tests -v
```

Python 3.11 cần cài nếu chạy AI tests trực tiếp ngoài Docker; nếu không, có thể chạy test trong container:

```powershell
Set-Location ..
docker compose run --rm ai-service python -m unittest discover -s tests -v
```

## Bảo mật và giới hạn

- Mọi biến `EXPO_PUBLIC_` được đóng gói vào ứng dụng; không đặt mật khẩu, private key hoặc secret backend vào đó.
- Không commit `mobile/.env.local`, service-account JSON hoặc credentials cá nhân.
- Email/Password Auth cần được bật trong Firebase Authentication; Firestore rules phải được deploy lên project đang sử dụng.
- Luyện nói là so khớp transcript, không phải đánh giá âm vị. AI Random Forest hiện dùng dữ liệu mô phỏng, cần đánh giá thêm với dữ liệu thực nghiệm trước khi diễn giải metric như hiệu năng thực tế.
- Expo Go ghi âm bằng module `expo-audio`; lần tải model Whisper đầu tiên cần Internet và xử lý transcript phụ thuộc máy đang chạy Docker.

## Cấu trúc repository

```text
ai-service/       FastAPI, model, scripts và tests
mobile/           Ứng dụng React Native/Expo và tests
docker-compose.yml
                  Môi trường phát triển AI service
docker-compose.prod.yml
                  Cấu hình AI service production
firestore.rules   Quy tắc truy cập Firestore
SETUP.md          Hướng dẫn cài đặt từng bước trên máy mới
```

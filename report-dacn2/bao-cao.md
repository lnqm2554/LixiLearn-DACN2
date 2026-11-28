# BÁO CÁO ĐỒ ÁN CHUYÊN NGÀNH 2

## XÂY DỰNG HỆ THỐNG HỌC TIẾNG ANH CÁ NHÂN HÓA SỬ DỤNG MÔ HÌNH AI

**Trường Đại học Công nghệ Thông tin và Truyền thông Việt – Hàn**<br>
**Khoa:** [Điền tên khoa theo quy định hiện hành]<br>
**Ngành:** Công nghệ phần mềm<br>
**Lớp:** [Điền lớp]<br>
**Sinh viên thực hiện:** [Điền họ tên và MSSV từng thành viên]<br>
**Giảng viên hướng dẫn:** [Điền họ tên, học hàm/học vị]<br>
**Địa điểm, thời gian:** [Đà Nẵng, năm]

> **Ghi chú biên tập:** Đây là bản thảo học thuật dựa trên source code và đề cương hiện có. Các mục trong ngoặc vuông cần được nhóm xác nhận. Mọi kết quả định lượng dưới đây thuộc dữ liệu mô phỏng, không phải đánh giá trên người học thật.

---

## LỜI CẢM ƠN

Nhóm xin chân thành cảm ơn giảng viên hướng dẫn đã định hướng, góp ý và hỗ trợ nhóm trong quá trình thực hiện Đồ án Chuyên ngành 2. Nhóm cũng cảm ơn các thầy cô và các bạn đã đóng góp ý kiến để nhóm hoàn thiện ứng dụng LixiLearn.

Do thời gian và kinh nghiệm thực hiện còn hạn chế, báo cáo và sản phẩm khó tránh khỏi thiếu sót. Nhóm mong nhận được góp ý của Hội đồng để tiếp tục hoàn thiện đề tài.

## NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN

[Để trống để giảng viên nhận xét và ký xác nhận.]

## TÓM TẮT

Đề tài xây dựng LixiLearn, một ứng dụng học tiếng Anh theo phiên ngắn, kết hợp thẻ từ vựng, lịch ôn lặp lại ngắt quãng SM-2, theo dõi tiến độ và gợi ý học tập từ mô hình phân loại. Ứng dụng đa nền tảng được phát triển bằng React Native và Expo. Dữ liệu hồ sơ, tiến độ và điểm xếp hạng được đồng bộ theo tài khoản bằng Firebase Authentication và Cloud Firestore. Một dịch vụ FastAPI cung cấp dự đoán từ mô hình Random Forest đã huấn luyện bằng scikit-learn.

Tập dữ liệu hiện tại gồm 5.000 mẫu được sinh mô phỏng từ các biến hành vi học tập. Trên phép chia train/test 80/20 có phân tầng, Random Forest tối ưu bằng GridSearchCV 5-fold đạt Accuracy 0,9250, F1-score 0,9220 và ROC-AUC 0,9842. Vì nhãn và dữ liệu được sinh theo quy tắc mô phỏng, các chỉ số này chỉ mô tả khả năng khớp trên phân phối mô phỏng, không chứng minh hiệu quả với người học thật. Chức năng luyện nói hiện nhận dạng lời nói thành văn bản và so khớp transcript bằng Levenshtein; chưa phân tích tín hiệu âm thanh hay âm vị.

**Từ khóa:** Micro-learning, SM-2, Random Forest, cá nhân hóa học tập, React Native, Firebase, FastAPI.

## MỤC LỤC

> Tạo mục lục tự động sau khi dàn trang. Thứ tự chương và tiêu đề đề xuất ở các phần dưới.

## DANH MỤC HÌNH

1. Kiến trúc tổng thể LixiLearn.
2. Biểu đồ Use Case tổng quát.
3. Mô hình dữ liệu Firestore.
4. Luồng đăng nhập và đồng bộ tiến độ.
5. Luồng học từ vựng và cập nhật lịch ôn.
6. Sơ đồ điều hướng ứng dụng.
7. Pipeline huấn luyện Random Forest.
8. So sánh các chỉ số Baseline và mô hình tối ưu.
9. Giao diện trang chủ.
10. Giao diện kho học từ vựng.
11. Giao diện luyện nói.
12. Giao diện bảng xếp hạng.

## DANH MỤC BẢNG

1. Yêu cầu chức năng.
2. Yêu cầu phi chức năng.
3. Các đặc trưng đầu vào của mô hình.
4. Cấu hình tìm kiếm siêu tham số.
5. So sánh kết quả Baseline và mô hình tối ưu.
6. Ma trận kiểm thử chức năng đề xuất.

## DANH MỤC TỪ VIẾT TẮT

| Từ viết tắt | Diễn giải |
|---|---|
| AI | Artificial Intelligence – Trí tuệ nhân tạo |
| API | Application Programming Interface |
| EF | Ease Factor – Hệ số dễ trong SM-2 |
| ML | Machine Learning – Học máy |
| SRS | Spaced Repetition System – Hệ thống lặp lại ngắt quãng |
| SM-2 | SuperMemo 2 |
| XP | Experience Points – Điểm kinh nghiệm |
| REST | Representational State Transfer |
| UI | User Interface – Giao diện người dùng |
| CV | Cross-Validation – Kiểm định chéo |

# MỞ ĐẦU

## 1. Lý do chọn đề tài

Việc học ngoại ngữ đòi hỏi người học vừa tiếp xúc thường xuyên với từ vựng, vừa ôn tập đúng thời điểm. Học theo danh sách dài hoặc chỉ dựa vào ghi nhớ chủ động có thể gây quá tải và khó duy trì thói quen. Ứng dụng di động cho phép chia nội dung thành phiên ngắn; thuật toán lặp lại ngắt quãng giúp sắp xếp lịch ôn, còn dữ liệu tương tác có thể dùng để thử nghiệm phương pháp cá nhân hóa.

Từ nhu cầu đó, nhóm xây dựng LixiLearn nhằm kết hợp micro-learning, flashcard, SM-2, gợi ý từ Random Forest và các yếu tố tạo động lực trong cùng một ứng dụng.

## 2. Mục tiêu

- Xây dựng ứng dụng học tiếng Anh đa nền tảng bằng React Native/Expo.
- Tổ chức flashcard theo chủ đề, hỗ trợ học và ôn tập với lịch SM-2.
- Lưu tiến độ cục bộ và đồng bộ hồ sơ/tiến độ theo tài khoản Firebase.
- Xây dựng pipeline Random Forest gồm baseline, tạo đặc trưng, tìm siêu tham số và đánh giá.
- Đóng gói dự đoán qua REST API FastAPI và tích hợp vào luồng học.
- Xây dựng luyện nói dựa trên nhận dạng transcript, streak, XP và bảng xếp hạng.

## 3. Đối tượng và phạm vi

Đối tượng nghiên cứu là ứng dụng học từ vựng tiếng Anh và cách sử dụng dữ liệu tương tác để đề xuất hoạt động học. Phạm vi hiện thực gồm ứng dụng web/native theo Expo, một dịch vụ AI, Firebase Authentication và Cloud Firestore.

Phạm vi chưa bao gồm đánh giá phát âm mức âm vị, xác thực điểm xếp hạng ở máy chủ tin cậy, dữ liệu huấn luyện người học thật, nghiên cứu đối chứng sư phạm hoặc xác minh triển khai production. Chức năng nhận dạng tiếng nói phụ thuộc trình duyệt/thiết bị và quyền microphone; native speech recognition cần development build.

## 4. Phương pháp thực hiện

Nhóm khảo sát yêu cầu trong đề cương, phân tích luồng nghiệp vụ, thiết kế kiến trúc client–service, hiện thực ứng dụng theo module, xây dựng dữ liệu mô phỏng và pipeline học máy, sau đó kiểm thử các đơn vị chính. Các thử nghiệm với tài khoản Firebase, Android/iOS thật và người học cần được ghi nhận riêng trong quá trình hoàn thiện báo cáo.

## 5. Bố cục

Báo cáo gồm bốn chương: cơ sở lý thuyết; phân tích và thiết kế; hiện thực hệ thống; thực nghiệm, kiểm thử và đánh giá. Phần cuối tổng kết kết quả, giới hạn và hướng phát triển.

# CHƯƠNG 1. CƠ SỞ LÝ THUYẾT

## 1.1. Micro-learning và flashcard

Micro-learning chia nội dung thành đơn vị nhỏ, có thể hoàn thành trong thời gian ngắn. Trong LixiLearn, mỗi flashcard lưu từ/cụm từ, phiên âm, nghĩa tiếng Việt, ví dụ song ngữ, chủ đề và trạng thái ôn tập. Kho hiện có 93 flashcard thuộc bốn nhóm: Công nghệ thông tin, Giao tiếp hàng ngày, Học thuật và Nghiên cứu, Môi trường làm việc. Người học có thể lọc theo chủ đề hoặc xem toàn bộ kho.

## 1.2. Lặp lại ngắt quãng và thuật toán SM-2

SM-2 điều chỉnh khoảng cách giữa các lần ôn dựa trên chất lượng câu trả lời \(q\), với \(q\in[0,5]\). Mỗi thẻ duy trì số lần nhớ liên tiếp \(n\), khoảng ôn \(I\) và hệ số dễ \(EF\).

- Nếu \(q < 3\), đặt lại số lần nhớ liên tiếp và lên lịch ôn lại sau một ngày.
- Nếu \(q \geq 3\): lần đầu có khoảng ôn 1 ngày; lần thứ hai 6 ngày; các lần sau lấy khoảng trước nhân hệ số dễ.
- Hệ số dễ được cập nhật theo công thức:

\[
EF' = \max\{1.3,\ EF + 0.1 - (5-q)\,[0.08 + (5-q)\,0.02]\}
\]

Ứng dụng lưu `interval`, `repetition`, `easeFactor` và `dueDate` trên từng thẻ. Chất lượng thấp làm đặt lại repetition; chất lượng cao hơn kéo dài chu kỳ theo SM-2. Đây là lịch ôn áp dụng trong sản phẩm, không phải một phép đo trực tiếp đường cong trí nhớ sinh học của từng cá nhân.

## 1.3. Random Forest và đặc trưng hành vi

Random Forest là mô hình tổ hợp nhiều cây quyết định. Mỗi cây được huấn luyện trên mẫu bootstrap và tập đặc trưng ngẫu nhiên; dự đoán phân lớp có thể tổng hợp từ biểu quyết của các cây, còn xác suất được lấy từ phân phối dự đoán.

Sáu đặc trưng gốc trong dữ liệu gồm độ khó thẻ, độ chính xác gần đây, thời gian phản hồi, số câu đúng liên tiếp, streak và số lần ôn. Pipeline tạo thêm bốn đặc trưng:

| Đặc trưng | Cách tính / ý nghĩa |
|---|---|
| `accuracy_per_second` | `recent_accuracy / (avg_response_time_ms / 1000)` |
| `retention_momentum` | `log1p(streak) * log1p(review_count)` |
| `confidence_index` | `consecutive_correct * recent_accuracy` |
| `difficulty_challenge` | `difficulty_level / (recent_accuracy + 0.1)` |

Đầu ra gồm xác suất thành công, lớp dự đoán và một trong ba gợi ý: `review_now`, `normal_schedule`, `challenge_mode`. Các ngưỡng trong API lần lượt dùng xác suất dưới 0,50 và từ 0,85 trở lên để chọn hai chế độ biên.

## 1.4. Chỉ số đánh giá phân lớp

- **Accuracy:** tỷ lệ dự đoán đúng trên toàn bộ mẫu.
- **Precision:** tỷ lệ dự đoán dương tính là đúng.
- **Recall:** tỷ lệ mẫu dương tính được nhận diện đúng.
- **F1-score:** trung bình điều hòa của Precision và Recall.
- **ROC-AUC:** khả năng xếp hạng mẫu dương cao hơn mẫu âm qua các ngưỡng phân loại.

Các chỉ số cần được diễn giải cùng cách lấy mẫu, nguồn nhãn và phân phối dữ liệu. Với nhãn mô phỏng, điểm số cao không đồng nghĩa hiệu quả trên dữ liệu ngoài thực tế.

## 1.5. Nhận dạng tiếng nói và so khớp transcript

`expo-speech` phát âm mẫu tiếng Anh; `expo-speech-recognition` cung cấp transcript từ lời nói. LixiLearn tính khoảng cách chỉnh sửa Levenshtein giữa transcript và từ mục tiêu rồi quy đổi thành tỷ lệ tương đồng. Cách này đánh giá văn bản mà bộ nhận dạng trả về; nó không phân tích sóng âm, âm vị, trọng âm hay ngữ điệu, do đó không thể gọi là chấm điểm phát âm chuyên sâu.

## 1.6. Công nghệ nền tảng

Ứng dụng sử dụng React Native/Expo và TypeScript; Zustand quản lý trạng thái; AsyncStorage lưu trạng thái cục bộ; Firebase Authentication quản lý tài khoản; Cloud Firestore lưu dữ liệu theo tài khoản và bảng xếp hạng; FastAPI cung cấp API; scikit-learn huấn luyện mô hình; Docker Compose hỗ trợ chạy dịch vụ AI trong môi trường phát triển.

## 1.7. Nguyên lý học tập được vận dụng

### 1.7.1. Luyện nhớ chủ động

Một phiên flashcard không chỉ là việc đọc lại đáp án. Người học được yêu cầu cố gắng truy hồi nghĩa của từ trước khi lật thẻ. Hoạt động truy hồi làm lộ ra khoảng cách giữa cảm giác “đã từng nhìn thấy” và khả năng tự nhớ lại, qua đó cung cấp tín hiệu để quyết định cần ôn lại hay có thể kéo dài thời gian đến lần gặp tiếp theo. Trong giao diện, mặt trước ưu tiên từ, phiên âm và lời nhắc nhớ nghĩa; mặt sau đưa ra nghĩa và ví dụ.

Quá trình tự đánh giá chất lượng là một biến đầu vào của SM-2. Đây không phải phép đo khách quan tuyệt đối: người học có thể đánh giá quá cao hoặc quá thấp khả năng của mình. Vì vậy, báo cáo mô tả đây là tín hiệu thao tác do người dùng cung cấp, không kết luận rằng quality đã đo được năng lực ngôn ngữ chính xác.

### 1.7.2. Phân bố nội dung theo phiên ngắn

Phiên ngắn giúp hạ thấp chi phí bắt đầu học và cho phép ứng dụng lồng việc học vào thời gian rảnh. Thiết kế này có ý nghĩa đối với trải nghiệm sử dụng nhưng không tự động bảo đảm kết quả tốt hơn. Để chứng minh hiệu quả sư phạm, cần thử nghiệm trên nhóm người học, định nghĩa trước thước đo (ví dụ khả năng nhớ sau một khoảng thời gian), có nhóm so sánh và kiểm soát các yếu tố gây nhiễu. Đề tài hiện tại mới hiện thực cơ chế và minh họa luồng sử dụng; chưa tiến hành nghiên cứu đối chứng.

### 1.7.3. Phản hồi tức thời và mục tiêu rõ ràng

Sau mỗi phản hồi, ứng dụng cập nhật lịch ôn, điểm kinh nghiệm và gợi ý tiếp theo. Phản hồi cho người học biết hành động kế tiếp thay vì để họ tự tìm trong toàn bộ danh sách. Thống kê tổng số thẻ, thẻ mới, thẻ cần ôn và thẻ đã học cung cấp mục tiêu có thể quan sát. Nếu dữ liệu thống kê bị hiểu nhầm (chẳng hạn thẻ mới bị tính chung là nội dung đang chờ học), giao diện cần giải thích rõ định nghĩa của từng nhóm.

### 1.7.4. Gamification như một cơ chế hỗ trợ động lực

XP, streak, cấp độ và bảng xếp hạng được dùng để thể hiện tiến độ và duy trì nhịp học. Gamification không thay thế nội dung học và không chứng minh người học ghi nhớ tốt hơn. Trong LixiLearn, XP là phần thưởng cho hoạt động: lượt trả lời chất lượng từ 3 trở lên nhận 15 XP, lượt thấp hơn nhận 5 XP; luyện nói nhận thưởng khi transcript đạt ngưỡng đã cài đặt. Những con số này là quy tắc ứng dụng, không phải kết quả thử nghiệm tối ưu về động lực.

## 1.8. Mô hình hóa trạng thái nhớ trong SRS

### 1.8.1. Các đại lượng lưu trên một thẻ

Lịch SM-2 được thực thi riêng cho từng flashcard. Trường `repetition` biểu diễn số lượt liên tiếp mà người học đánh giá đạt chất lượng tối thiểu; `interval` biểu diễn số ngày dự kiến đến lần ôn sau; `easeFactor` điều chỉnh tốc độ tăng chu kỳ; `dueDate` là mốc thời gian cụ thể. Ngoài ra, ứng dụng còn lưu `difficulty`, `topic` và nội dung học tập, nhưng các trường này không phải đại lượng SM-2.

Điểm cần phân biệt là thời gian ôn của thuật toán với trạng thái giao diện. Trạng thái “mới” được nhận diện khi `repetition === 0`; “cần ôn” được quyết định theo ngày đến hạn; “đã học” là các thẻ đã có tiến độ nhưng chưa đến hạn. Vì `repetition` trở về 0 sau câu trả lời chất lượng thấp, một thẻ đã từng học có thể được đưa trở lại nhóm mới theo quy tắc hiện tại. Cách phân loại đó là lựa chọn sản phẩm và có thể được điều chỉnh nếu muốn phân biệt “chưa từng học” với “đang học lại”.

### 1.8.2. Chất lượng câu trả lời

SM-2 truyền thống dùng thang quality nguyên từ 0 đến 5. Khoảng 0–2 biểu thị câu trả lời không đạt mức cần thiết; 3–5 biểu thị đã nhớ ở mức có thể lên lịch tiếp. Ứng dụng nhận quality qua các nút đánh giá của người học (cần kiểm tra nhãn/nút cụ thể khi dàn trang bản phát hành), sau đó áp dụng điều kiện `quality >= 3`.

Chất lượng là đầu vào có tính chủ quan. Nếu một người học chọn quality 5 dù vừa đoán đúng, lịch có thể tăng nhanh hơn thực tế; nếu luôn chọn mức thấp, lịch sẽ lặp lại dày. Một hệ thống hoàn thiện hơn có thể kết hợp mức tự đánh giá với kết quả câu hỏi, thời gian trả lời và lịch sử đúng sai, nhưng cần thiết kế quy tắc rõ ràng để không tính lặp cùng một tín hiệu trong nhiều đặc trưng.

### 1.8.3. Cập nhật khoảng ôn

Giả sử một thẻ vừa được trả lời với quality \(q\), repetition hiện tại là \(n\), interval hiện tại là \(I\) và ease factor hiện tại là \(EF\). Quy tắc triển khai được mô tả như sau:

1. Kiểm tra `q` là số nguyên từ 0 đến 5; nếu không, hàm ném lỗi miền giá trị.
2. Với `q < 3`, đặt repetition mới bằng 0 và interval bằng 1 ngày.
3. Với `q >= 3` và repetition bằng 0, interval kế tiếp bằng 1 ngày.
4. Với `q >= 3` và repetition bằng 1, interval kế tiếp bằng 6 ngày.
5. Với `q >= 3` và repetition lớn hơn 1, interval kế tiếp bằng `round(previousInterval × previousEaseFactor)`.
6. Sau đó cập nhật EF theo công thức và áp dụng cận dưới 1,3; ngày đến hạn được tạo bằng cách cộng interval ngày vào thời điểm hiện tại.

Trong mã, EF được cập nhật sau khi dùng `previousEaseFactor` để tính khoảng ôn. Vì vậy interval của lượt hiện tại dựa trên EF cũ, còn EF mới ảnh hưởng các lượt tiếp theo. Đây là chi tiết quan trọng khi giải thích kết quả của từng ví dụ.

### 1.8.4. Ví dụ minh họa

| Tình huống | Trạng thái trước lượt trả lời | Chất lượng | Kết quả interval | Kết quả repetition | Diễn giải |
|---|---|---:|---:|---:|---|
| Thẻ chưa có chuỗi nhớ | `n=0`, `I=1`, `EF=2,50` | 4 | 1 ngày | 1 | Bắt đầu chuỗi nhớ |
| Lượt tiếp theo đạt | `n=1`, `I=1`, `EF≈2,50` | 4 | 6 ngày | 2 | Dùng mốc thứ hai của SM-2 |
| Chuỗi đã hình thành | `n=2`, `I=6`, `EF=2,50` | 5 | 15 ngày | 3 | `round(6×2,50)` |
| Trả lời không đạt | `n=3`, `I=15`, `EF=2,50` | 2 | 1 ngày | 0 | Khởi động lại chuỗi |

Bảng trên minh họa phép tính; ngày cụ thể phụ thuộc thời điểm chạy và múi giờ thiết bị. `dueDate` được lưu dưới dạng ISO string. Vì thời điểm được tạo ở thiết bị người dùng, trong vận hành đa múi giờ cần xác định rõ lịch ôn dùng ngày địa phương hay UTC để tránh sai lệch quanh nửa đêm.

### 1.8.5. Ưu điểm và giới hạn của SM-2 trong ứng dụng

SM-2 đơn giản, minh bạch và tính toán nhanh trên thiết bị; mỗi thẻ có lịch riêng nên tiến độ của thẻ này không buộc phải giống thẻ khác. Không cần gửi từng đáp án lên server để tính ngày ôn. Điều này phù hợp bản thử nghiệm và giúp nhóm giải thích được vì sao một thẻ được lên lịch lại.

Ngược lại, SM-2 không mô hình hóa trực tiếp toàn bộ lịch sử học, độ khó ngôn ngữ theo người dùng hoặc sự quên do khoảng thời gian không đều. Cấu hình quality và EF ban đầu ảnh hưởng mạnh đến chu kỳ. Cần đo tỷ lệ nhớ ở lần ôn kế tiếp để đánh giá chất lượng lịch, thay vì chỉ xác nhận hàm trả ra đúng `interval`.

## 1.9. Cơ sở mô hình Random Forest

### 1.9.1. Cây quyết định

Cây quyết định phân chia không gian đặc trưng thành các vùng bằng những điều kiện dạng “độ chính xác nhỏ hơn ngưỡng”, “thời gian phản hồi vượt ngưỡng” hoặc “độ khó bằng một mức”. Mỗi nút chọn phép chia nhằm làm các nhánh con đồng nhất hơn về nhãn. Với bài toán nhị phân, một độ đo thường gặp là Gini impurity:

\[
Gini(S)=1-\sum_{k=1}^{K}p_k^2
\]

trong đó \(p_k\) là tỷ lệ lớp \(k\) tại tập mẫu \(S\). Khi chia một nút, thuật toán so sánh mức giảm impurity có trọng số giữa các nhánh. Cây sâu có thể mô tả quan hệ phức tạp nhưng dễ ghi nhớ nhiễu; giới hạn độ sâu và số mẫu tối thiểu trong nút lá là các cách kiểm soát độ phức tạp.

### 1.9.2. Tổ hợp nhiều cây

Random Forest tạo nhiều cây trên các mẫu bootstrap khác nhau. Mỗi nút chỉ xét ngẫu nhiên một phần các đặc trưng, nhờ đó giảm tương quan giữa cây. Với phân loại, lớp cuối cùng dựa trên biểu quyết; xác suất thường được tổng hợp từ phân phối lớp ở các lá. API dùng `predict_proba` để lấy xác suất lớp thành công và `predict` để lấy nhãn rời rạc.

Tham số `n_estimators` kiểm soát số cây; `max_depth` giới hạn độ sâu; `min_samples_split` đặt ngưỡng số mẫu tối thiểu để chia nút; `min_samples_leaf` giới hạn số mẫu ở lá; `max_features` xác định số đặc trưng được xét ở mỗi phép chia. Việc tăng số cây thường làm dự đoán ổn định hơn nhưng tăng chi phí huấn luyện và kích thước mô hình.

### 1.9.3. Lý do chọn mô hình cho đồ án

Với dữ liệu dạng bảng nhỏ gồm biến số, Random Forest là baseline thực dụng: không đòi hỏi chuẩn hóa tuyến tính, có thể mô hình hóa tương tác phi tuyến và cung cấp feature importance để thảo luận. Mô hình cũng dễ đóng gói bằng joblib và tải một lần khi dịch vụ khởi động.

Việc chọn Random Forest không chứng minh đây là mô hình tốt nhất. Để so sánh khách quan, cần có baseline đơn giản (ví dụ Logistic Regression hoặc cây đơn), xác định cùng một chiến lược chia dữ liệu và tránh tối ưu chỉ một mô hình. Trong pipeline hiện tại, “baseline” vẫn là Random Forest với 50 cây; báo cáo phải gọi chính xác là baseline Random Forest, không mô tả đó là baseline tuyến tính hoặc baseline ngây thơ.

### 1.9.4. Ưu điểm và hạn chế

Ưu điểm là ít nhạy với thang đo khác nhau, có thể xử lý tương tác, thường không đòi hỏi tiền xử lý phức tạp và có thể ước lượng importance. Hạn chế gồm mô hình khó giải thích ở mức một quyết định đơn lẻ; feature importance kiểu impurity có thể thiên lệch với đặc trưng có nhiều giá trị; xác suất chưa chắc đã được hiệu chuẩn; và nếu dữ liệu huấn luyện không phản ánh người dùng thật thì mô hình có thể học quy tắc mô phỏng thay vì hành vi học tập thực tế.

## 1.10. Thiết kế đặc trưng và nguồn nhãn

### 1.10.1. Sáu biến đầu vào gốc

| Tên trường | Kiểu | Miền huấn luyện dự kiến | Ý nghĩa |
|---|---|---|---|
| `difficulty_level` | Số nguyên | 1–3 | Mức độ dễ, trung bình, khó do dữ liệu gán |
| `recent_accuracy` | Số thực | 0,0–1,0 | Tỷ lệ đúng gần đây |
| `avg_response_time_ms` | Số thực | khoảng 800–10.000 trong dữ liệu sinh | Thời gian phản hồi trung bình, mili giây |
| `consecutive_correct` | Số nguyên | 0–10 | Số câu đúng liên tục |
| `streak` | Số nguyên | 0–30 | Số ngày duy trì học trong dữ liệu mô phỏng |
| `review_count` | Số nguyên | 1–15 | Số lần đã ôn thẻ |

### 1.10.2. Bốn biến được tạo thêm

| Tên trường | Đặc điểm | Điểm cần lưu ý |
|---|---|---|
| `accuracy_per_second` | Chia độ chính xác cho thời gian phản hồi tính bằng giây | Giá trị nhạy với phản hồi nhanh; API chặn mẫu đầu vào bằng 100 ms khi tính mẫu đơn |
| `retention_momentum` | Tích hai logarit `log1p` | Giảm tăng trưởng quá nhanh so với phép nhân thô |
| `confidence_index` | Nhân số đúng liên tiếp với accuracy | Hai tín hiệu có thể tương quan |
| `difficulty_challenge` | Độ khó chia cho accuracy cộng 0,1 | Biến tăng khi difficulty cao hoặc accuracy thấp |

Trong huấn luyện, feature engineering nhận một DataFrame và tạo các cột trên. Trong API, các công thức được tính lại trên payload đơn lẻ rồi DataFrame được sắp thứ tự theo `feature_names` đã lưu cùng mô hình. Hai đường đi phải thống nhất về tên, đơn vị, công thức và thứ tự cột; nếu khác nhau, mô hình có thể nhận dữ liệu sai mà không nhất thiết phát sinh lỗi kiểu dữ liệu.

### 1.10.3. Ý nghĩa của nhãn

Nhãn `success_outcome` được sinh từ một công thức xác suất đặt trước: accuracy và số câu đúng làm tăng logit; thời gian phản hồi, độ khó cao làm giảm; streak và số lần ôn có ảnh hưởng nhỏ. Sau sigmoid, thêm nhiễu Gaussian rồi ngưỡng 0,5 để tạo nhãn 0/1. Đây là ground truth được định nghĩa bởi kịch bản mô phỏng, không phải quan sát độc lập về “nắm vững” của sinh viên.

Vì nhãn được tạo trực tiếp từ các đặc trưng đầu vào, mô hình có thể đạt điểm cao khi tái tạo quy tắc sinh nhãn. Điều đó hữu ích để kiểm tra pipeline kỹ thuật nhưng tạo nguy cơ diễn giải quá mức. Không nên đưa kết quả thành tuyên bố rằng hệ thống dự báo thành công học tập với độ chính xác 92,5% trong lớp học.

## 1.11. Thiết kế đánh giá phân lớp

### 1.11.1. Ma trận nhầm lẫn

Với hai lớp, kết quả có thể phân thành true positive (TP), true negative (TN), false positive (FP) và false negative (FN). Trong bối cảnh LixiLearn, một false positive có thể là hệ thống cho rằng thẻ đã nắm vững trong khi người học cần ôn; false negative có thể là hệ thống đánh giá thấp một thẻ mà người học thực sự đã nhớ. Tác động sản phẩm của hai loại lỗi khác nhau, do đó chỉ xem Accuracy có thể che khuất quyết định nào nên ưu tiên.

| Thực tế / Dự đoán | Dự đoán cần củng cố (0) | Dự đoán nắm vững (1) |
|---|---:|---:|
| Cần củng cố (0) | TN | FP |
| Nắm vững (1) | FN | TP |

### 1.11.2. Công thức metric

\[
Accuracy=\frac{TP+TN}{TP+TN+FP+FN}
\]
\[
Precision=\frac{TP}{TP+FP},\quad Recall=\frac{TP}{TP+FN}
\]
\[
F1=2\cdot\frac{Precision\cdot Recall}{Precision+Recall}
\]

ROC-AUC được tính từ các điểm trên đường cong ROC, thể hiện TPR theo FPR khi dịch chuyển ngưỡng. AUC gần 1 cho thấy thứ tự xếp hạng tốt trên tập đánh giá tương ứng; không bảo đảm xác suất đầu ra đã hiệu chuẩn hoặc ngưỡng quyết định phù hợp với mục tiêu sư phạm.

### 1.11.3. Vì sao dùng nhiều metric

Accuracy thuận tiện để tóm tắt nhưng chịu ảnh hưởng tỷ lệ lớp. Precision hữu ích nếu muốn hạn chế trường hợp gợi ý thử thách không phù hợp; Recall hữu ích nếu muốn tìm nhiều trường hợp cần củng cố; F1 cân bằng Precision/Recall ở một ngưỡng; ROC-AUC đánh giá khả năng phân biệt xuyên ngưỡng. Việc chọn metric tối ưu phải liên kết với chi phí lỗi. Pipeline hiện chọn F1 cho GridSearchCV, sau đó báo cáo cả năm chỉ số trên holdout test.

## 1.12. Nhận dạng tiếng nói và khoảng cách chỉnh sửa

### 1.12.1. Chuỗi xử lý

1. Ứng dụng hiển thị từ tiếng Anh, phiên âm và nghĩa.
2. Người học yêu cầu phát âm mẫu hoặc cấp quyền microphone để nói.
3. Thư viện speech recognition của nền tảng trả transcript cuối.
4. Ứng dụng chuyển transcript và từ mục tiêu về chữ thường, loại khoảng trắng hai đầu.
5. Nếu hai chuỗi giống hệt, điểm là 100%; nếu không, tính Levenshtein.
6. Điểm tương đồng được ánh xạ thành mức phản hồi.
7. Ở phiên đạt ngưỡng 70%, ứng dụng cộng XP một lần trong phiên đó.

### 1.12.2. Levenshtein

Khoảng cách Levenshtein giữa hai chuỗi là số phép chèn, xóa hoặc thay thế tối thiểu để biến chuỗi thứ nhất thành chuỗi thứ hai. Gọi \(d(s,t)\) là khoảng cách và \(L=\max(|s|,|t|)\), điểm tương đồng được tính:

\[
Similarity(s,t)=\max\left(0,\ round\left(100\times\frac{L-d(s,t)}{L}\right)\right)
\]

Ví dụ mục tiêu `cat`, transcript `cat` cho khoảng cách 0 và điểm 100%; `cut` chỉ khác một ký tự nên khoảng cách 1, điểm khoảng 67%; transcript rỗng trả 0%. Phép tính này chỉ so chuỗi ký tự.

### 1.12.3. Các yếu tố gây sai lệch

Transcript phụ thuộc ngôn ngữ mô hình, chất lượng micro, tạp âm, tốc độ nói, cách phát âm, hệ thống nhận dạng và khả năng mạng. Người học phát âm đúng nhưng bộ nhận dạng sai sẽ nhận điểm thấp; ngược lại, từ mục tiêu dễ bị nhận nhầm thành một chuỗi tương tự vẫn có thể nhận điểm cao. Một từ dài và từ ngắn cũng có hành vi tỷ lệ khác nhau khi chỉ một ký tự bị sai.

Do đó giao diện phải ghi rõ “độ khớp văn bản nhận diện”. Nếu muốn chấm phát âm theo âm vị, cần đánh giá riêng mô hình/dịch vụ pronunciation assessment, dữ liệu âm thanh và quy trình đồng thuận; không thể suy ra chất lượng phát âm chỉ từ Levenshtein.

## 1.13. Dịch vụ Firebase và Firestore

### 1.13.1. Authentication

Firebase Authentication xử lý vòng đời tài khoản, xác thực email/password và trả UID ổn định cho phiên đăng nhập. Ứng dụng dùng UID làm khóa dữ liệu, không sử dụng email làm khóa collection. Trên nền tảng native, Auth persistence được cấu hình với AsyncStorage; trên web sử dụng `getAuth` của Firebase SDK. Lỗi Auth được phân loại theo mã `code`, giúp thông báo không phụ thuộc việc một lỗi có thuộc cùng class trong runtime hay không.

### 1.13.2. Mô hình tài liệu

Cloud Firestore là cơ sở dữ liệu NoSQL dạng collection/document. LixiLearn sử dụng tài liệu `users/{uid}` cho hồ sơ và tiến độ; `leaderboard/{uid}` dành cho thông tin điểm xếp hạng công khai giới hạn. Một tài liệu hồ sơ chứa profile và progress; tiến độ bao gồm danh sách flashcard có trạng thái SRS, chủ đề lựa chọn, các lượt review gần đây, chuỗi đúng liên tiếp và lịch sử XP.

Chọn một tài liệu cho snapshot giúp khôi phục trạng thái theo UID trong một luồng đơn giản. Tuy nhiên, khi số thẻ hoặc lịch sử lớn, kích thước tài liệu và chi phí ghi cần được theo dõi. Mô hình hiện tại giới hạn lịch sử review trong store và xpHistory được giữ tối đa khoảng 1.000 sự kiện phía client; cần xem xét phân mảnh thành subcollection nếu quy mô dữ liệu tăng.

### 1.13.3. Lắng nghe realtime và consistency

`onSnapshot` cung cấp cập nhật từ Firestore; metadata cho biết snapshot có đến từ cache hay không. Luồng khởi tạo chờ snapshot không phải cache trước khi đánh dấu state sẵn sàng, tránh ghi đè dữ liệu server chỉ vì local chưa đồng bộ. Khi state thay đổi, client debounce khoảng 500 ms để gộp ghi Firestore và leaderboard. Đây là tối ưu giảm số lần ghi, không phải cơ chế giao dịch nhiều tài liệu.

### 1.13.4. Security Rules và giới hạn

Rules cho `users/{uid}` yêu cầu người đăng nhập có UID trùng với document ID để đọc/ghi. `leaderboard/{uid}` yêu cầu người đọc đã đăng nhập; ghi create/update chỉ cho owner và giới hạn các trường, kiểu dữ liệu, giá trị không âm, tên hiển thị tối đa 60 ký tự và `updatedAt` là thời điểm request. Quy tắc này kiểm soát quyền và hình dạng dữ liệu; không xác minh rằng XP được tính đúng ở server vì client có thể gửi một giá trị giả nhưng vẫn hợp lệ về cấu trúc.

## 1.14. Kiến trúc ứng dụng đa nền tảng

### 1.14.1. React Native và Expo

React Native cho phép mô tả giao diện bằng component React và dựng giao diện native; Expo bổ sung công cụ chạy, export web và cấu hình build. LixiLearn dùng chung logic TypeScript cho các nền tảng hỗ trợ, nhưng khả năng của module native vẫn phụ thuộc bản build. `expo-speech-recognition` không có sẵn trong Expo Go, vì vậy trải nghiệm web không thay thế development build trên thiết bị.

### 1.14.2. Trạng thái và persistence

Zustand lưu state học tập tập trung để màn hình có thể truy cập cùng một user/cards/xpHistory. Middleware persist kết nối với AsyncStorage. Việc lưu cục bộ hỗ trợ khôi phục sau khi đóng ứng dụng nhưng không đồng nghĩa đã đồng bộ cloud. State có các cờ `hydrationStatus`, `cloudOwnerId`, `cloudSyncDirty` và `cloudSyncStatus` để phân biệt đã load, thuộc tài khoản nào, có thay đổi chưa ghi và tình trạng kết nối.

### 1.14.3. Giao tiếp REST

Client gửi POST JSON đến FastAPI. `EXPO_PUBLIC_AI_SERVICE_URL` được đọc lúc build; nếu không có URL thì web mặc định localhost 8000, Android emulator dùng 10.0.2.2, còn iOS cần cấu hình rõ. Client đặt timeout 3.500 ms. Vì URL có tiền tố public, không đặt credential/secret trong biến này. Service dự đoán không sử dụng Firebase credential và không phải backend quản lý hồ sơ.

### 1.14.4. Docker trong môi trường phát triển

Docker đóng gói Python dependencies và mô hình/service thành container. Compose ánh xạ cổng 8000, mount thư mục AI ở môi trường phát triển và có healthcheck gọi endpoint gốc. Cấu hình development có reload và CORS wildcard không credentials để hỗ trợ cổng Expo localhost; cấu hình production tách riêng, tắt reload và yêu cầu allowlist. Việc có file compose không tự xác nhận triển khai hạ tầng production; cần lưu bằng chứng môi trường thực tế khi viết kết quả.

# CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 2.1. Tác nhân và yêu cầu chức năng

Tác nhân chính là **Người học**. Các hệ thống ngoài tương tác với ứng dụng gồm Firebase Authentication/Firestore, dịch vụ AI FastAPI và dịch vụ nhận dạng tiếng nói của nền tảng.

| Mã | Yêu cầu chức năng |
|---|---|
| F01 | Đăng ký, đăng nhập, đăng xuất và khôi phục mật khẩu bằng email/password. |
| F02 | Xem hồ sơ, cấp độ, XP, streak và tiến độ học. |
| F03 | Duyệt flashcard, lọc chủ đề và học/ôn theo lịch. |
| F04 | Chấm chất lượng lượt ôn, cập nhật lịch SM-2 và ghi nhận thống kê hành vi. |
| F05 | Gửi đặc trưng đến AI service để nhận xác suất và đề xuất hoạt động. |
| F06 | Nghe phát âm mẫu, nhận dạng lời nói và hiển thị độ khớp transcript. |
| F07 | Ghi nhận XP/streak và xem bảng xếp hạng tuần/toàn khóa. |
| F08 | Đồng bộ hồ sơ, tiến độ và dữ liệu xếp hạng với Firestore theo tài khoản. |

## 2.2. Yêu cầu phi chức năng

| Nhóm | Yêu cầu |
|---|---|
| Tương thích | Giao diện xây dựng với Expo cho web và ứng dụng native; tính năng nhận dạng native cần development build. |
| Tính nhất quán | Dữ liệu tài khoản được phân tách theo UID; tiến độ cache cục bộ và đồng bộ cloud. |
| Khả năng phản hồi | API dự đoán có timeout phía client; giao diện thông báo rõ khi dùng fallback hoặc xảy ra lỗi. |
| Khả năng bảo trì | Chia module theo màn hình, dịch vụ, store, kiểu dữ liệu và tiện ích. |
| Khả năng kiểm thử | Có unit tests cho thuật toán, mapping/sync data, client AI, auth error, transcript và leaderboard. |
| Giới hạn tin cậy | Điểm bảng xếp hạng được tính và gửi từ client; rules giới hạn UID/shape nhưng chưa bảo đảm chống gian lận. |

## 2.3. Kiến trúc tổng thể

![Kiến trúc tổng thể LixiLearn](./figures/architecture.svg)

**Hình 2.1.** Kiến trúc tổng thể. Ứng dụng gọi AI service qua HTTP và đồng bộ tài khoản với Firebase. Trạng thái Zustand được lưu cục bộ để phục vụ quá trình học; Firestore là nơi đồng bộ dữ liệu giữa các phiên của cùng người dùng.

## 2.4. Biểu đồ Use Case

![Biểu đồ Use Case tổng quát](./figures/use-case.svg)

**Hình 2.2.** Các chức năng chính của người học và các dịch vụ ngoài hệ thống.

## 2.5. Thiết kế dữ liệu

![Mô hình dữ liệu Firestore](./figures/firestore-data-model.svg)

**Hình 2.3.** Dữ liệu người học được lưu trong `users/{uid}`; dữ liệu công khai tối thiểu cho xếp hạng được lưu trong `leaderboard/{uid}`. Tài khoản chỉ đọc/ghi dữ liệu hồ sơ của mình; bảng xếp hạng yêu cầu đăng nhập để đọc, mỗi người chỉ ghi tài liệu có UID tương ứng. Mô hình và dataset huấn luyện được lưu riêng trong AI service.

![Luồng đăng nhập và đồng bộ tiến độ](./figures/auth-sync-flow.svg)

**Hình 2.4.** Luồng xác thực, khôi phục snapshot, merge từ vựng và ghi cloud có debounce.

## 2.6. Luồng học và đồng bộ

![Luồng học và cập nhật lịch ôn](./figures/study-sequence.svg)

**Hình 2.5.** Luồng học: ứng dụng lấy thẻ, ghi nhận phản hồi, cập nhật SM-2, gửi dữ liệu để nhận gợi ý AI và lưu snapshot học tập. Nếu API AI không khả dụng, app có fallback được gắn nhãn nguồn; fallback không phải kết quả dự đoán từ Random Forest.

![Sơ đồ điều hướng ứng dụng](./figures/navigation-map.svg)

**Hình 2.6.** Năm tab chính và hai chế độ trong khu vực học từ vựng.

## 2.7. Đặc tả một số nghiệp vụ

### Đăng nhập và khôi phục tiến độ

1. Người học đăng nhập bằng email và mật khẩu.
2. Firebase Authentication xác thực và trả về UID.
3. Ứng dụng lắng nghe tài liệu `users/{uid}` trên Firestore.
4. Sau khi nhận dữ liệu cloud không đến từ cache, ứng dụng khôi phục hồ sơ/tiến độ; nếu tài liệu chưa tồn tại thì tạo snapshot ban đầu.
5. Khi trạng thái học đổi, client trì hoãn ghi để gom cập nhật và đồng bộ snapshot của chính UID.
6. Khi đăng xuất, state được reset để không dùng lẫn tiến độ giữa các tài khoản.

### Dự đoán và ôn tập

Ứng dụng tạo payload từ độ khó, độ chính xác gần đây, thời gian phản hồi, số câu đúng liên tiếp, streak và số lần ôn. API kiểm tra miền giá trị đầu vào, tạo các đặc trưng bổ sung, gọi mô hình nếu model đã nạp, rồi trả xác suất/lớp/gợi ý. Ứng dụng dùng gợi ý để ưu tiên nội dung học tiếp; nếu không kết nối được, nguồn kết quả được đánh dấu fallback.

## 2.8. Mô tả tác nhân

| Tác nhân | Vai trò | Dữ liệu/hoạt động liên quan |
|---|---|---|
| Người học | Sử dụng các chức năng, đưa ra câu trả lời và tự đánh giá chất lượng nhớ | Tài khoản, thẻ, lượt ôn, XP, streak |
| Firebase Authentication | Xác minh danh tính, duy trì phiên và cung cấp UID | Email/password, UID, display name |
| Cloud Firestore | Lưu snapshot người học và entry bảng xếp hạng; phát thông báo thay đổi | `users/{uid}`, `leaderboard/{uid}` |
| AI service | Nhận đặc trưng học tập, trả xác suất và đề xuất | Payload dự đoán không bao gồm mật khẩu |
| Bộ nhận dạng tiếng nói của nền tảng | Chuyển phát ngôn thành transcript | Microphone, transcript tạm/thành phẩm do nền tảng trả về |

Firebase Auth/Firestore và AI service là hệ thống ngoài ranh giới ứng dụng mobile. Mô hình Random Forest không thực hiện đăng nhập, không truy vấn Firestore và không lưu tiến độ. Speech recognition được cung cấp qua native/browser capability; ứng dụng chỉ nhận transcript để so khớp.

## 2.9. Đặc tả Use Case

### UC-01: Đăng ký tài khoản

| Thuộc tính | Mô tả |
|---|---|
| Tác nhân chính | Người học |
| Tiền điều kiện | Ứng dụng khởi tạo được cấu hình Firebase |
| Kích hoạt | Chọn chế độ tạo tài khoản và nhấn gửi |
| Luồng chính | Nhập tên/email/mật khẩu → chuẩn hóa email, tên → kiểm tra trường bắt buộc và độ dài mật khẩu tối thiểu → gửi yêu cầu Firebase → tạo Auth user → cập nhật display name → lắng nghe Auth state → khởi tạo snapshot người học nếu Firestore chưa có |
| Luồng thay thế | Email đã được dùng, mật khẩu yếu, mạng lỗi hoặc dịch vụ trả mã lỗi → ánh xạ thành thông báo phù hợp; lỗi cập nhật display name sau khi tài khoản đã tạo chỉ ghi cảnh báo, không báo sai rằng đăng ký thất bại |
| Hậu điều kiện | Tài khoản có UID; tiến độ cloud được tạo/khôi phục sau bước sync |

Ứng dụng dùng cờ `isSubmittingRef` để tránh gửi lặp khi người dùng nhấn nhiều lần. Mật khẩu không được đưa vào tài liệu Firestore hay leaderboard. Khi triển khai báo cáo, cần kiểm tra chính sách hiện hành của Firebase và không ghi lại mật khẩu hoặc token vào ảnh/log.

### UC-02: Đăng nhập và khôi phục tiến độ

1. Người học nhập email và mật khẩu ở màn hình Auth.
2. Ứng dụng chuẩn hóa email, từ chối trường rỗng và gửi yêu cầu tới Firebase Auth.
3. Nếu thành công, Auth state cung cấp UID; ứng dụng bắt đầu nghe tài liệu `users/{uid}`.
4. Snapshot cache không được dùng làm căn cứ đánh dấu khởi tạo cloud hoàn tất.
5. Snapshot server hợp lệ được parse theo `schemaVersion`; danh sách thẻ được hợp nhất để bổ sung từ vựng mới mà giữ trạng thái thẻ đã lưu.
6. Nếu tài liệu chưa tồn tại, hệ thống tạo snapshot ban đầu theo UID, tên và email tài khoản.
7. Sau khi xác nhận trạng thái, màn hình học có thể sử dụng state đúng của tài khoản đó.

Luồng lỗi: Auth từ chối đăng nhập thì giữ người dùng ở màn hình Auth và đưa thông báo phân loại. Firestore không truy cập được thì store chuyển trạng thái `error`, lưu thông tin lỗi để UI hiển thị; không giả định đồng bộ thành công. Nếu schema không hợp lệ, parser ném lỗi thay vì lặng lẽ trả một tài liệu rỗng.

### UC-03: Học thẻ mới hoặc ôn thẻ đến hạn

**Tiền điều kiện:** Store đã nạp và có danh sách thẻ.<br>
**Luồng chính:** Chọn chủ đề → chọn chế độ tất cả/từ mới/cần ôn/đã học → xem mặt trước → thử nhớ → lật thẻ để xem nghĩa/ví dụ → chọn mức chất lượng → ứng dụng cập nhật SM-2 và ghi thời gian phản hồi → cộng XP theo kết quả → có thể lấy gợi ý AI → chọn thẻ tiếp theo → khi hoàn tất phiên, cập nhật streak theo giới hạn mỗi ngày.<br>
**Luồng thay thế:** Không có thẻ phù hợp thì hiển thị trạng thái hoàn thành/rỗng; đổi bộ lọc xóa trạng thái đang xem và gợi ý cũ; API AI lỗi thì sử dụng fallback có nhãn; người học bỏ qua thẻ thì chuyển đến thẻ kế tiếp mà không tính một lượt đánh giá.<br>
**Hậu điều kiện:** Tiến độ của thẻ và lịch sử hoạt động thay đổi trong store, sau đó được persist cục bộ và đồng bộ cloud khi tài khoản sở hữu state.

### UC-04: Duyệt kho và tìm từ

Người học chuyển sang chế độ duyệt để thấy toàn bộ từ thuộc chủ đề đang chọn, tìm theo từ tiếng Anh, phiên âm, nghĩa tiếng Việt hoặc ví dụ tiếng Anh, xem trạng thái mới/cần ôn/đã học và mở trực tiếp một thẻ. Chuỗi tìm kiếm được chuẩn hóa Unicode NFD, bỏ dấu kết hợp, chuyển chữ thường và trim trước khi so khớp chứa. Chức năng hiện là lọc phía client trên dữ liệu đã tải; không gọi server tìm kiếm và không phân trang Firestore.

### UC-05: Luyện nói

**Tiền điều kiện:** Có flashcard và trình duyệt/thiết bị hỗ trợ speech recognition.<br>
**Luồng chính:** Mở tab luyện nói → nghe phát âm mẫu nếu muốn → cấp quyền → nói từ mục tiêu → nhận transcript cuối → tính điểm tương đồng → xem feedback → nếu đạt ngưỡng thưởng thì cộng XP một lần trong phiên.<br>
**Luồng thay thế:** Người học từ chối quyền, thiết bị không hỗ trợ, transcript rỗng hoặc callback lỗi → hiển thị trạng thái lỗi/hướng dẫn thử lại, không trao thưởng.<br>
**Hậu điều kiện:** Kết quả được trình bày như độ khớp văn bản; không lưu bản ghi âm trong luồng ứng dụng hiện tại.

### UC-06: Xem bảng xếp hạng

Người học chọn “Tuần này” hoặc “Toàn khóa”. App truy vấn collection tương ứng, sắp xếp theo weekly XP hoặc total XP, giới hạn top 100, cập nhật theo snapshot realtime và đánh dấu entry hiện tại theo UID. Nếu người dùng chưa có entry thì giao diện dùng XP cục bộ để hiển thị điểm cá nhân nhưng không tự khẳng định người đó đã được xếp hạng. Lỗi quyền hoặc index Firestore được đưa ra UI; không tạo dữ liệu mẫu để che lỗi truy vấn.

## 2.10. Ma trận truy vết yêu cầu

| Yêu cầu | Màn hình/module | Dữ liệu | Kiểm thử liên quan |
|---|---|---|---|
| F01 Auth | `AuthScreen`, Firebase Auth, `authErrors` | UID, profile | auth errors, manual sign-up/sign-in |
| F02 Hồ sơ | `HomeScreen`, `ProfileScreen`, store | user, XP, streak | userStore, gamification |
| F03 Duyệt/học | `StudyScreen`, mock cards, study filters | cards, selectedTopic | vocabulary, studyFilters |
| F04 Lịch ôn | `srs.ts`, store review actions | interval, repetition, EF, dueDate | SRS tests |
| F05 Dự đoán | `aiService.ts`, FastAPI `/predict` | PredictionPayload/Response | AI client/API tests |
| F06 Luyện nói | `SpeakingScreen`, speech evaluation | transcript, score | speechEvaluation tests |
| F07 XP/rank | leaderboard data/cloud, leaderboard screen | XP events, leaderboard entry | leaderboard, gamification |
| F08 Đồng bộ | learner sync/data mapping, Firebase | schemaVersion, user progress | learnerSyncData tests |

Ma trận giúp theo dõi khoảng trống: một yêu cầu có giao diện nhưng chưa có test, hoặc có test đơn vị nhưng chưa có kiểm thử tích hợp. Trước khi nộp, nhóm nên cập nhật cột “Kiểm thử liên quan” bằng lệnh chạy và kết quả thật, không chỉ liệt kê tên file.

## 2.11. Mô hình miền và quan hệ dữ liệu

### 2.11.1. Các thực thể logic

| Thực thể | Thuộc tính quan trọng | Quan hệ / vòng đời |
|---|---|---|
| User | id, name, email, xp, level, streak, lastActiveDate | Một người học có nhiều flashcard state, XP event và review |
| Flashcard | id, word, phonetic, meaningVi, exampleEn/exampleVi, difficulty, topic | Nội dung từ vựng ghép với trạng thái SRS của người học |
| ReviewStat | quality, responseTimeMs | Một mục trong cửa sổ các lượt đánh giá gần đây |
| XPEvent | amount, createdAt | Mỗi lần cộng XP tạo một sự kiện phục vụ tổng hợp tuần |
| LearnerSnapshot | user, cards, selectedTopic, recentReviews, consecutiveCorrect, xpHistory | Đơn vị persist cục bộ và trao đổi cloud |
| LeaderboardEntry | id, displayName, totalXp, weeklyXp, streak, weekKey | Một entry trên mỗi UID |
| PredictionPayload | user_id, card_id, feature fields | Yêu cầu tạm thời gửi tới AI API |
| PredictionResponse | probability, outcome, action, version, factor, source | Phản hồi để UI chọn trình tự học và giải thích |

Trong bản triển khai, flashcard content và tiến độ SM-2 cùng nằm trong đối tượng thẻ. Đây là mô hình thuận tiện cho ứng dụng đơn người học; nếu một thẻ dùng chung cho nhiều user thì nội dung và tiến độ nên tách thành catalog chung và user-card state để giảm trùng lặp.

### 2.11.2. Lược đồ learner cloud

Tài liệu người học có `schemaVersion: 1`, khối `profile` và khối `progress`. Profile lưu tên, email, streak, XP, level và thời điểm hoạt động gần nhất. Progress lưu cards, selectedTopic, recentReviews, consecutiveCorrect, xpHistory. Hàm chuyển đổi cloud kiểm tra đúng phiên bản, kiểu object, array, miền số nguyên và các trường bắt buộc trước khi đưa dữ liệu vào store.

`mergeVocabularyCards` dùng ID thẻ để ghép dữ liệu: với ID hiện hữu, giữ bản đã lưu (bao gồm lịch SRS); với ID mới, thêm nội dung từ bộ từ hiện tại. Các thẻ do người học tự tạo không bị xóa chỉ vì không có trong bộ từ tĩnh. Chính sách này cho phép cập nhật nội dung mà không reset lịch học, nhưng cần định nghĩa thêm cách xử lý khi nội dung nghĩa/phiên âm được sửa mà ID không đổi.

### 2.11.3. Lược đồ leaderboard

Entry lưu displayName, totalXp, weeklyXp, streak, weekKey và updatedAt. Query tuần lọc theo `weekKey`, sắp xếp `weeklyXp` giảm dần và dùng composite index; query toàn khóa sắp xếp `totalXp` giảm dần. Khi điểm bằng nhau, client sắp tên tăng dần để kết quả ổn định trong danh sách đã tải. Giới hạn 100 entry có nghĩa app không thể tính thứ hạng thật của một tài khoản nằm ngoài top 100 nếu chưa có truy vấn bổ sung.

## 2.12. Đặc tả API AI

### 2.12.1. Request

| Trường | Kiểu | Ràng buộc phía API | Ghi chú |
|---|---|---|---|
| `user_id` | string | độ dài 1–128 | định danh trong payload, không phải secret |
| `card_id` | string | độ dài 1–128 | thẻ cần dự đoán |
| `difficulty_level` | integer | 1–3 | ánh xạ easy/medium/hard |
| `recent_accuracy` | number | 0–1 | tỷ lệ |
| `avg_response_time_ms` | number | >0 và ≤60.000 | mili giây |
| `consecutive_correct` | integer | ≥0 | chuỗi đúng |
| `streak` | integer | ≥0 | số ngày |
| `review_count` | integer | ≥1 | lượt ôn |

Ví dụ payload tài liệu (ID minh họa, không phải tài khoản thật):

```json
{
  "user_id": "learner_demo",
  "card_id": "it_example",
  "difficulty_level": 2,
  "recent_accuracy": 0.8,
  "avg_response_time_ms": 2400,
  "consecutive_correct": 3,
  "streak": 4,
  "review_count": 2
}
```

### 2.12.2. Response và xử lý

Phản hồi gồm `card_id`, `success_probability` trong [0,1], `predicted_outcome` 0/1, `recommended_action`, `model_version` và `key_factor`. Client bổ sung `source` để phân biệt kết quả model, fallback trong service và fallback offline. Trường `source` phía client là phân loại ứng dụng; API backend không gửi trường này theo schema hiện tại.

Ngưỡng nghiệp vụ dùng `<0,50` cho ôn ngay, `>=0,85` cho thử thách và phần còn lại theo lịch bình thường. Ngưỡng là quy tắc hiện thực, chưa được chọn qua nghiên cứu tối ưu. Khi service khởi động mà không nạp được model, endpoint vẫn có thể dùng heuristic; app đánh dấu version tương ứng thay vì gọi đó là Random Forest.

### 2.12.3. Lỗi và khả năng tương thích

FastAPI/Pydantic từ chối payload sai miền bằng lỗi validation. Mạng hoặc URL không hợp lệ được xử lý ở client, có timeout 3,5 giây và fallback offline. Nếu thêm/sửa trường, cần đồng bộ interface TypeScript, Pydantic schema, feature engineering, test fixture và báo cáo API. Mẫu request/response nên được version hóa nếu sau này thay đổi thuật toán hoặc thứ tự đặc trưng.

## 2.13. Thiết kế điều hướng và trải nghiệm giao diện

Thanh điều hướng gồm năm tab: Khởi đầu, Góc học, Luyện nói, Bảng vàng và Góc riêng. Tab bar lấy chiều rộng cửa sổ cùng safe-area inset để tính chiều cao/padding, rút gọn nhãn trên màn hình hẹp và cung cấp accessibility label. Điều này hỗ trợ thao tác chạm và trình đọc màn hình tốt hơn so với chỉ dùng biểu tượng không nhãn.

Góc học có hai chế độ riêng: luyện flashcard và duyệt kho. Bộ lọc chủ đề ngang, thống kê toàn kho và chip trạng thái cho phép chuyển giữa tất cả/từ mới/cần ôn/đã học. Chế độ duyệt có tìm kiếm trên từ, phiên âm, nghĩa và ví dụ tiếng Anh; chọn hàng từ sẽ mở thẻ đó trong chế độ flashcard. Những thiết kế này khắc phục hạn chế chỉ đưa người học vào một chuỗi thẻ cố định.

Home tập trung vào mục tiêu học hiện tại, thông tin streak/XP và nút điều hướng vào Góc học. Speaking hiển thị từ mục tiêu, phiên âm, nghĩa, nút nghe mẫu, nút microphone, trạng thái nhận dạng và thẻ feedback. Leaderboard cung cấp chuyển đổi tuần/toàn khóa, podium, thứ hạng cá nhân, danh sách và thông báo khi dữ liệu rỗng/lỗi/loading. Profile tổng hợp thông tin người dùng và tiến độ; cần sử dụng ảnh chụp riêng nếu muốn mô tả chi tiết các phần tử trong tab này.

## 2.14. Thiết kế độ tin cậy, quyền riêng tư và ranh giới tin cậy

Các luồng dữ liệu nhạy cảm cần được phân loại. Mật khẩu chỉ đi qua Firebase Authentication; không gửi tới AI service, không lưu trong Firestore tiến độ. UID dùng để phân vùng tài liệu cá nhân. Entry leaderboard công khai tên hiển thị và số liệu học tập nhưng loại trừ email. Transcript được dùng để hiển thị kết quả; báo cáo hiện không khẳng định ứng dụng lưu audio.

Ba ranh giới cần trình bày:

1. **Client–Firebase:** Security Rules xác thực UID và shape entry; cần kiểm thử rules bằng Auth thật hoặc Emulator.
2. **Client–AI:** dữ liệu hành vi gửi qua HTTP(S) phụ thuộc cấu hình URL và mạng; URL local phát triển không phải endpoint production.
3. **Client–leaderboard:** dữ liệu điểm do client tính nên client có thể bị sửa đổi; rule shape/owner không phải chống gian lận.

Không nên ghi vào báo cáo rằng sản phẩm “an toàn tuyệt đối” hoặc “chống sửa điểm”. Các kết luận phù hợp là dữ liệu được tách theo UID và có rules hiện hành, đồng thời nêu rõ các giới hạn chưa giải quyết.

## 2.15. Quyết định thiết kế và phương án thay thế

| Quyết định | Lý do hiện tại | Phương án khác | Đánh đổi |
|---|---|---|---|
| React Native/Expo | Dùng chung TypeScript và giao diện cho nhiều nền tảng | Flutter, native riêng | Expo native module cần development build |
| Firebase Auth + Firestore | Giảm thời gian xây backend; có Auth và realtime | Node.js/PostgreSQL | Client SDK yêu cầu Rules chặt; điểm vẫn do client tạo |
| Zustand + AsyncStorage | Trạng thái gọn, lưu local và tích hợp đơn giản | Redux Toolkit, SQLite | Cần tự xử lý sync/ownership/migration |
| FastAPI | Tách riêng Python/scikit-learn khỏi app | Nhúng model vào mobile | API yêu cầu mạng và quản lý endpoint |
| Random Forest | Hợp dữ liệu bảng, dễ chạy CPU | Logistic Regression, Gradient Boosting | Tính giải thích và tổng quát hóa cần kiểm chứng |
| SM-2 | Thuật toán gọn, minh bạch và phổ biến | Leitner, thuật toán xác suất khác | Không học tham số từ dữ liệu người dùng hiện tại |
| Client-generated leaderboard | Dễ demo realtime trong phạm vi môn học | Callable function/server-side scoring | Chưa chống gian lận, phù hợp demo chứ chưa production |

## 2.16. Tiêu chí nghiệm thu đề xuất

| Mã | Tiêu chí | Minh chứng cần lưu |
|---|---|---|
| AC-01 | Người dùng có thể đăng ký/đăng nhập; lỗi phổ biến có thông báo | Video/ảnh đã che email, log mã lỗi |
| AC-02 | Đổi tài khoản không lộ tiến độ tài khoản trước | Hai UID và snapshot Firestore đã che dữ liệu nhận dạng |
| AC-03 | Đánh giá thẻ cập nhật đúng interval, repetition, EF và dueDate | Test SM-2 và trước/sau trên UI |
| AC-04 | Đổi chủ đề/trạng thái và tìm kiếm thay đổi danh sách đúng | Ảnh từng bộ lọc và test |
| AC-05 | API trả schema hợp lệ và app phân biệt model/fallback | `/docs`, test API, log phiên bản model |
| AC-06 | Leaderboard tuần/toàn khóa sắp xếp và realtime đúng | Hai phiên đăng nhập/test account |
| AC-07 | Quyền microphone được xử lý đúng cả cấp và từ chối | Video hoặc ảnh trên Android development build |
| AC-08 | Layout không tràn ở viewport nhỏ | Ảnh 320px và test tab bar |

Đây là tiêu chí nghiệm thu đề xuất, không phải tuyên bố tất cả đã hoàn tất. Nhóm nên đánh dấu “Đạt/Không đạt/Chưa chạy”, người kiểm thử, ngày chạy và liên kết minh chứng.

# CHƯƠNG 3. HIỆN THỰC HỆ THỐNG

## 3.1. Ứng dụng di động

Ứng dụng được tổ chức thành các màn hình trang chủ, góc học, luyện nói, bảng xếp hạng và hồ sơ. Zustand lưu user, flashcard, lịch sử ôn gần đây, streak, XP và lịch sử XP. AsyncStorage persist trạng thái trên thiết bị. Kho flashcard có 93 mục thuộc bốn chủ đề; bộ lọc chủ đề tương tác với luồng học.

SM-2 được tách thành tiện ích độc lập, kiểm tra đầu vào quality từ 0 đến 5, cập nhật repetition/interval/ease factor và due date. Streak giới hạn cập nhật tối đa một lần mỗi ngày. XP được ghi vào lịch sử để tổng hợp điểm tuần.

## 3.2. Xác thực và đồng bộ Firestore

Firebase Authentication dùng phương thức Email/Password. Trên React Native, Auth được khởi tạo với AsyncStorage persistence; trên web sử dụng Firebase Auth persistence mặc định của SDK. Dữ liệu hồ sơ và tiến độ nằm trong `users/{uid}`. Đồng bộ phân biệt owner của snapshot và trạng thái cloud để tránh khởi tạo tài khoản mới bằng dữ liệu thuộc tài khoản khác.

Bảng xếp hạng sử dụng `leaderboard/{uid}` và cập nhật theo snapshot realtime; có chế độ tuần và toàn khóa, giới hạn danh sách hiển thị tối đa 100 entry. Tài liệu công khai chỉ có tên hiển thị và thống kê XP/streak, không chứa email. Vì client tự tạo điểm, rules không thay thế việc xác minh điểm trong backend tin cậy.

## 3.3. AI service và huấn luyện

`ai-service/train.py` đọc dữ liệu CSV, tạo bốn đặc trưng bổ sung, chia train/test theo tỷ lệ 80/20 với stratify và `random_state=42`, huấn luyện baseline Random Forest rồi dùng `GridSearchCV` 5-fold với F1-score làm tiêu chí. Mô hình tối ưu, thứ tự đặc trưng, tham số và metric được lưu để API sử dụng.

API FastAPI có endpoint kiểm tra trạng thái và `/predict`. Pydantic ràng buộc miền của payload. Ứng dụng dùng URL cấu hình qua `EXPO_PUBLIC_AI_SERVICE_URL`; nếu API lỗi hoặc chưa cấu hình trên nền tảng, client có nhánh fallback riêng để giao diện tiếp tục sử dụng được.

## 3.4. Luyện nói

Ứng dụng phát âm từ mục tiêu bằng giọng `en-US`, yêu cầu quyền micro/nhận dạng rồi nhận transcript. Kết quả được chuẩn hóa và so khớp bằng khoảng cách Levenshtein. Mức tương đồng từ 70% trở lên được dùng để trao XP trong luồng hiện tại. Đây là cơ chế phản hồi dựa trên nhận dạng văn bản, không phải đánh giá phát âm âm học.

## 3.5. Triển khai phát triển

Docker Compose khởi chạy AI service; healthcheck theo dõi trạng thái API. Cấu hình development cho phép CORS phù hợp với các cổng Expo localhost; cấu hình production tách riêng, tắt reload và yêu cầu allowlist origin cụ thể. Chưa có cơ sở để khẳng định ứng dụng đã triển khai production hoặc kiểm thử đầy đủ trên thiết bị thật.

## 3.6. Phân chia module và trách nhiệm

| Thành phần | Trách nhiệm | Hợp đồng quan trọng |
|---|---|---|
| `screens/` | Hiển thị và điều phối tương tác người dùng | Đọc/ghi store, gọi service |
| `store/useUserStore.ts` | Nguồn state client, persistence và hành động học | `LearnerSnapshot`, actions |
| `constants/mockCards.ts` | Chủ đề và flashcard ban đầu | `Flashcard[]`, topic IDs |
| `constants/expandedVocabulary.ts` | Từ vựng bổ sung | Mảng card có ID ổn định |
| `utils/srs.ts` | Tính lịch ôn SM-2 | Quality, previous state → review result |
| `utils/studyFilters.ts` | Xác định trạng thái học của thẻ | Card → new/due/learned |
| `utils/studyRecommendations.ts` | Chọn chỉ số thẻ kế tiếp theo gợi ý | Card list, action → index |
| `utils/speechEvaluation.ts` | Tính khoảng cách và feedback transcript | Hai chuỗi → điểm text match |
| `services/aiService.ts` | URL, payload, timeout và fallback | POST `/predict` |
| `services/firebase.ts` | Khởi tạo Firebase App/Auth/Firestore | Cấu hình môi trường |
| `services/learnerSyncData.ts` | Validate/map/migrate snapshot | Local/cloud schema |
| `services/learnerCloudSync.ts` | Subscribe, debounce, flush, publish | Firebase SDK + store |
| `services/leaderboardData.ts` | Tạo entry, tính tuần, sắp hạng | `LeaderboardEntry` |
| `services/leaderboardCloud.ts` | Query snapshot và ghi entry | `leaderboard/{uid}` |
| `ai-service/main.py` | Validation, feature transform, inference | Pydantic request/response |
| `ai-service/train.py` | Train/evaluate/export model | CSV, joblib, evaluation JSON |

Phân chia này giúp kiểm thử từng lớp độc lập, nhưng có nhiều hợp đồng đi qua hai ngôn ngữ. Thay đổi một trường payload phải đồng bộ TypeScript và Pydantic; thay đổi schema cloud phải đồng bộ type, parser, serializer, Rules và test. Các test mapping giúp ngăn lỗi do tài liệu cũ hoặc dữ liệu không đúng kiểu.

## 3.7. Quản lý state và persist trên client

`useUserStore` lưu user, cards, selectedTopic, recentReviews, consecutiveCorrect, xpHistory và trạng thái hydration/cloud. `persist` lưu key `lixilearn-user-state-v1`, hiện version 4. Khi migrate từ phiên bản cũ, store gắn cờ tiến độ cũ cần xử lý, đặt lại owner khi cần và khởi tạo các cờ sync; tài khoản mới không được lấy tùy tiện state của tài khoản khác.

Các hành động chính:

- `incrementStreak()` gọi tiện ích cập nhật chuỗi theo ngày hoạt động.
- `addXP(amount)` tăng tổng XP và thêm event có timestamp; event list được giới hạn để tránh tăng vô hạn trong state local.
- `recordReviewStats(quality, responseTimeMs)` cập nhật chuỗi đúng liên tiếp và cửa sổ tối đa mười lượt gần đây.
- `updateCardReview(cardId, result)` chỉ cập nhật trường lịch của card có ID tương ứng.
- `getFilteredCards()` trả danh sách theo chủ đề hiện chọn.
- `getRecentAccuracy()` lấy tỷ lệ lượt gần đây có quality ≥ 3; nếu chưa có lượt thì trả giá trị khởi tạo 0,8.
- `getAverageResponseTime()` tính thời gian phản hồi trung bình; nếu chưa có dữ liệu thì trả 2.500 ms.

Các giá trị khởi tạo và fallback trên là giả định sản phẩm để app có thể chạy từ phiên đầu tiên. Khi đưa số liệu học thật vào mô hình, cần phân biệt rõ dữ liệu quan sát với mặc định khởi tạo; nếu không, payload ban đầu có thể chứa tín hiệu giả lập.

## 3.8. Luồng học flashcard chi tiết

### 3.8.1. Chọn phạm vi thẻ

`StudyScreen` nhận cards và selectedTopic từ store, sau đó tạo danh sách theo chủ đề. Trạng thái học được xác định bởi tiện ích filter. Màn hình cho phép chọn view flashcards hoặc library; filter học có các nhóm all/new/due/learned. Khi đổi chủ đề hoặc bộ lọc, ứng dụng xóa card đang chọn, trạng thái completion, mặt đang lật và gợi ý cũ để tránh dùng phản hồi của thẻ trước cho thẻ mới.

### 3.8.2. Duyệt kho

Library lọc danh sách theo chủ đề hiện tại. Tìm kiếm áp dụng lên `word`, `phonetic`, `meaningVi` và `exampleEn`, sau khi chuẩn hóa dấu tiếng Việt. Hàng thẻ hiển thị từ, phiên âm, tối đa hai dòng nghĩa, tên chủ đề và trạng thái. Khi người học chọn một hàng, ứng dụng quay lại chế độ flashcard, đặt active ID, bỏ filter trước đó và mở card đã chọn.

### 3.8.3. Thời gian phản hồi và SM-2

Thời điểm bắt đầu được ghi ở ref khi card đổi. Khi đánh giá, ứng dụng lấy hiệu số `Date.now() - startTime`, ghi quality và response time, gọi `calculateSRS` với repetition/interval/easeFactor hiện tại, rồi cập nhật kết quả vào store. `pendingReviewedCardId` giữ thẻ vừa trả lời trong danh sách tạm thời nếu trạng thái lọc thay đổi ngay sau đánh giá, để người học vẫn xem được phản hồi.

### 3.8.4. XP và kết thúc phiên

Lượt đánh giá quality ≥ 3 nhận 15 XP; dưới 3 nhận 5 XP. Khi đi đến cuối danh sách, ứng dụng tăng streak rồi hiển thị trạng thái hoàn tất. Cơ chế streak chỉ tăng nếu ngày hoạt động thỏa quy tắc trong tiện ích gamification; gọi nhiều lần cùng ngày không liên tục cộng streak.

Việc cộng điểm cho cả lượt chưa nhớ là lựa chọn khuyến khích hoàn thành; không nên mô tả XP như thước đo chính xác trình độ. Nên dùng “điểm hoạt động” thay vì “điểm năng lực” trong phần giải thích.

## 3.9. Tích hợp gợi ý AI vào phiên học

Sau khi cập nhật thống kê, ứng dụng ánh xạ difficulty thành số 1/2/3, lấy accuracy gần đây, thời gian phản hồi giới hạn tối đa 9.000 ms trong payload, chuỗi đúng dự kiến sau lượt hiện tại, streak hiện tại và `review_count = repetition + 1`. Client gửi request qua Axios với timeout 3.500 ms.

AI response có `recommended_action` ảnh hưởng cách chọn thẻ kế tiếp qua tiện ích study recommendation. Màn hình duy trì trạng thái đang tải và hiển thị card phân tích khi có phản hồi. Nguồn prediction phân biệt:

1. `model`: version bắt đầu `RandomForest`, model đã nạp và API trả từ mô hình.
2. `service_fallback`: API dùng heuristic vì model không nạp được/không tồn tại.
3. `offline_fallback`: client không có URL phù hợp hoặc request thất bại.

Ba nguồn này có thể trả về cùng một action nhưng mức bằng chứng khác nhau. Khi chụp ảnh hoặc ghi kết quả, cần nhìn `model_version`/`source` để không ghi heuristic thành dự đoán Random Forest. Dự đoán không quyết định lịch SRS thay thế: SM-2 vẫn cập nhật theo quality; AI chủ yếu ảnh hưởng ưu tiên thẻ tiếp theo.

## 3.10. Đăng ký, lỗi Auth và quản lý session

AuthScreen hỗ trợ hai chế độ sign-in/sign-up và khôi phục password. Email được trim và lowercase; tên được trim. Đăng ký yêu cầu đủ tên/email/mật khẩu và mật khẩu dài tối thiểu sáu ký tự. Lỗi được phân loại bằng Firebase `code`, sau đó ánh xạ sang thông báo tiếng Việt. Cờ ref và state ngăn submit song song.

Sau khi Firebase tạo Auth user thành công, app cập nhật user local với UID, tên và email. `updateProfile(displayName)` có nhánh cảnh báo riêng; nếu cập nhật display name không thành công, app không biến kết quả tạo account thành thông báo đăng ký thất bại vì tài khoản đã tồn tại. Khi sign-out, store reset về state không sở hữu UID trước đó; quá trình khởi tạo account tiếp theo tạo snapshot theo UID mới.

Các test auth errors kiểm tra mapping mã lỗi độc lập với Firebase runtime. Kiểm thử này không thay thế việc thao tác signup/login thật, email reset hoặc xác minh hành vi sau khi mất mạng.

## 3.11. Đồng bộ learner state

### 3.11.1. Bắt đầu subscription

`subscribeToLearnerCloud(user)` thiết lập `onSnapshot` với metadata để bỏ qua snapshot từ cache khi chưa khởi tạo. Trong lần đầu:

- Nếu cloud document tồn tại và hợp lệ, app map từ document về `LearnerSnapshot`.
- Nếu state local thuộc cùng UID và đang dirty, app có thể ưu tiên snapshot local để tránh mất thay đổi chưa ghi.
- Nếu cloud document không tồn tại, app tạo initial snapshot. Tiến độ local legacy chỉ được giữ khi có cờ migration hợp lệ; nếu không, tạo state rỗng cho UID.
- Khi snapshot được đặt vào store, app subscribe store để theo dõi thay đổi và lên lịch sync.

### 3.11.2. Debounce và xác nhận ghi

Thay đổi learner state được serialize thành document và so sánh JSON key với bản cloud gần nhất. Nếu nội dung chưa đổi, không ghi. Nếu thay đổi, app đặt dirty và hẹn ghi sau khoảng 500 ms; cập nhật mới trong khoảng đó thay timer cũ. Sau `setDoc` thành công, state key được cập nhật, dirty được xóa và sync status chuyển ready.

Leaderboard có timer riêng và hàng đợi ghi tuần tự. Khi kết thúc phiên hoặc trước khi cần flush, `flushLearnerCloudSync` chờ persist learner snapshot rồi publish leaderboard. Lỗi cloud được log và đưa vào trạng thái error; lỗi leaderboard được log riêng. Tách hai luồng giúp lỗi publish ranking không nhất thiết làm sai báo cáo đồng bộ learner.

### 3.11.3. Xung đột và giới hạn

Snapshot cloud có thể đến trễ sau một ghi local. `pendingLocalStateKey` nhận diện snapshot tương ứng với thay đổi đang chờ để tránh áp lại state không cần thiết. Khi có pending local write, snapshot khác bị giữ để không ghi đè thay đổi. Đây là logic điều phối phía client, không phải transaction phân tán có bảo đảm tuyến tính giữa nhiều thiết bị cùng ghi một UID.

Nếu nhiều thiết bị học cùng tài khoản đồng thời, tài liệu snapshot đầy đủ có thể gặp cập nhật cuối cùng thắng và làm mất một số thay đổi. Bản hiện tại phù hợp demo một phiên/một thiết bị; đồng bộ cộng tác hoặc offline merge cần chiến lược phiên bản/timestamps hoặc mô hình sự kiện.

## 3.12. Xếp hạng và thống kê XP

`XPEvent` lưu amount và createdAt. Hàm tính XP tuần lấy ngày đầu tuần là thứ Hai theo timezone local của thiết bị, cộng sự kiện từ đầu tuần đến thời điểm tham chiếu và bỏ sự kiện có timestamp không hợp lệ/tương lai. `weekKey` cũng là ngày bắt đầu tuần ở dạng `yyyy-mm-dd`.

Entry được tạo từ tên hiển thị (trim, giới hạn 60 ký tự, fallback “Người học”), tổng XP, XP tuần, streak và week key. Query Firestore:

- Tuần: `where weekKey == currentWeekKey`, `orderBy weeklyXp desc`, `limit 100`, cần composite index.
- Toàn khóa: `orderBy totalXp desc`, `limit 100`.

Client sort lại theo score giảm dần, khi bằng điểm thì theo displayName để ổn định trong danh sách nhận về. Rank cá nhân là vị trí trong mảng đã truy vấn. Hạn chế top 100 và chưa có phân trang/aggregate server cần được nêu khi giải thích số người xếp hạng.

Trang chủ hiện trình bày các thẻ thống kê ngắn; con số thứ hạng gắn sẵn trong một số phiên bản giao diện không thay cho rank động trong tab Bảng vàng. Khi trình bày trước Hội đồng, dùng thứ hạng từ màn hình leaderboard đang tải Firestore và không dùng nhãn tĩnh trên Home làm kết quả xếp hạng.

## 3.13. Phân hệ luyện nói

`SpeakingScreen` lấy card theo chỉ số hiện tại, hiển thị chủ đề/từ/phiên âm/nghĩa. Nút nghe mẫu gọi `Speech.speak` với locale `en-US`; nút microphone yêu cầu quyền speech recognition và bắt đầu phiên một lần, không continuous. Chỉ xử lý event result cuối; transcript rỗng đặt lỗi. Event error ánh xạ trường hợp không được cấp quyền và lỗi chung. Event end đưa trạng thái ghi âm về false.

`evaluateTranscriptMatch` bỏ khoảng trắng đầu/cuối và chuyển chữ thường. Khớp chính xác trả 100%; trường hợp khác tính Levenshtein, lấy độ dài chuỗi lớn hơn làm mẫu số, làm tròn về số nguyên. Mức phản hồi excellent từ 85%, good từ 65%, còn lại cần luyện thêm. Điều kiện trao thưởng trong màn hình là từ 70%; vì ngưỡng thưởng khác mốc feedback “good/excellent”, báo cáo cần phân biệt hai quy tắc này.

`hasReceivedReward` là ref trong component để một kết quả final không cộng thưởng lặp lại trong cùng lượt. Khi chuyển từ hoặc bắt đầu phiên mới, ref được đặt lại. Đây là bảo vệ giao diện theo session; không phải cơ chế chống gian lận nếu điểm được gửi từ client.

## 3.14. Kiểm soát lỗi và trạng thái rỗng

| Tình huống | Xử lý hiện tại | Thông tin báo cáo cần nêu |
|---|---|---|
| Firebase config thiếu | Ném lỗi cấu hình có hướng dẫn file `.env.local` | Không che bằng tài khoản giả |
| Auth thất bại | Mã lỗi được log, UI thông báo thân thiện | Không log mật khẩu |
| Firestore schema sai | Parser ném lỗi, sync chuyển error | Không tự trả snapshot thành công |
| AI URL sai | Log lỗi cấu hình, client fallback offline | Gắn nguồn fallback |
| AI timeout/network | Cảnh báo request, fallback offline | Không ghi nhận như model đã chạy |
| Model artifact thiếu | Service dùng heuristic fallback | `/` báo model_loaded=false |
| Leaderboard rỗng | UI hiển thị hướng dẫn tham gia | Không tự sinh học viên giả để che trạng thái |
| Microphone bị từ chối | Hiển thị yêu cầu quyền | Không cộng XP khi không có transcript hợp lệ |

Các thông báo người dùng cần tránh lộ nội dung kỹ thuật nhạy cảm nhưng cần đủ rõ để khôi phục. Console log dùng prefix theo phân hệ giúp phân loại lỗi trong lúc phát triển; log production cần có mức, định danh request không nhạy cảm và chính sách lưu giữ.

## 3.15. Giao diện, responsive và khả năng truy cập

Giao diện dùng bảng màu Warm Vanilla & Terracotta với nền sáng, surface bo góc và màu nhấn nâu đỏ. Component sử dụng biểu tượng lucide-react-native và style theo `StyleSheet`. Tab bar lấy safe area từ `react-native-safe-area-context`; trên màn hình hẹp, nhãn có thể ẩn theo hàm `getTabBarLayout`, nhưng vẫn có accessibility label cho từng tab.

Các nút có role/state accessibility cho tab và các lựa chọn; bộ lọc hiển thị trạng thái selected. Nội dung học dài đặt trong ScrollView. Khu vực tìm kiếm có label; thông báo lỗi speech hiển thị cạnh nút micro. Trải nghiệm web được chụp ở viewport desktop; test layout ở 320px có sẵn trong repo theo phần hướng dẫn dự án, nhưng cần chạy lại và ghi kết quả khi phát hành báo cáo.

## 3.16. Quy trình cài đặt và khởi chạy

### Môi trường web

1. Cài Node.js phù hợp với Expo SDK được khai báo.
2. Sao chép `mobile/.env.example` thành `mobile/.env.local`.
3. Điền Firebase Web API key, Auth domain, project ID và app ID; không đưa private key vào biến `EXPO_PUBLIC_`.
4. Chạy `npm ci` trong `mobile/`, sau đó `npx expo start`.
5. Mở web bằng phím `w` hoặc lệnh tương ứng; cấu hình AI URL mặc định trỏ localhost nếu không override.
6. Đăng nhập hoặc dùng chế độ local nếu app cấu hình cho phép; kiểm tra status AI và cloud trước khi chụp ảnh.

### AI service

1. Từ root, chạy `docker compose up -d ai-service`.
2. Chờ healthcheck chuyển healthy.
3. Gọi endpoint gốc để xem status/model loaded.
4. Gửi payload kiểm thử qua `/docs` hoặc lệnh client không chứa thông tin người dùng thật.
5. Khi sửa CORS/biến môi trường, tạo lại container để áp dụng config.

Native build và speech recognition cần development build; Expo Go không đủ để xác nhận module native. Trên thiết bị thật, AI URL phải là IP có thể truy cập từ thiết bị, không dùng localhost của điện thoại.

## 3.17. Kiểm thử tự động và tích hợp liên tục

Mobile dùng Node test runner với các file `*.test.cjs`; TypeScript được kiểm tra riêng bằng `tsc --noEmit`; Expo web export phát hiện lỗi cấu hình bundler. AI service có unittest cho Pydantic/FastAPI endpoint. GitHub Actions được mô tả trong repo chạy các bước kiểm tra mobile và AI khi push/pull request.

Unit test xác minh các hàm nhỏ và hợp đồng; chúng không chứng minh Firebase Rules production đã triển khai đúng, API mạng ở thiết bị có thể truy cập, quyền microphone hoạt động hay UI render trên mọi cỡ màn hình. Vì vậy report phân biệt test tự động, integration test và manual acceptance.

# CHƯƠNG 4. THỰC NGHIỆM, KIỂM THỬ VÀ ĐÁNH GIÁ

## 4.1. Thiết lập thực nghiệm mô hình

![Pipeline huấn luyện Random Forest](./figures/model-pipeline.svg)

**Hình 4.1.** Các bước từ dataset mô phỏng đến artifact được FastAPI sử dụng.

Tập dữ liệu hiện có chứa **5.000 mẫu mô phỏng**, sáu đặc trưng gốc và một nhãn `success_outcome` (1: nắm vững, 0: cần củng cố). Dữ liệu được sinh từ phân phối/ràng buộc trong `generate_dataset.py`; nhãn tạo từ hàm xác suất phụ thuộc các biến đầu vào và có thêm nhiễu. Đây không phải dữ liệu thu thập từ người học. Chia train/test 80/20 cho khoảng 4.000 mẫu huấn luyện và 1.000 mẫu kiểm tra; tập train được dùng trong kiểm định chéo 5-fold.

Baseline dùng Random Forest 50 cây. Lưới tìm kiếm gồm `n_estimators` {100, 150}, `max_depth` {6, 10, 14}, `min_samples_split` {2, 5}, `min_samples_leaf` {1, 3} và `max_features` {sqrt, log2}. Cấu hình tốt nhất được ghi nhận: 150 cây, độ sâu tối đa 14, `max_features=sqrt`, `min_samples_split=5`, `min_samples_leaf=1`.

## 4.2. Kết quả mô hình

| Chỉ số | Baseline | Tối ưu | Chênh lệch tuyệt đối |
|---|---:|---:|---:|
| Accuracy | 0,9220 | 0,9250 | +0,0030 |
| Precision | 0,9322 | 0,9326 | +0,0004 |
| Recall | 0,9053 | 0,9115 | +0,0062 |
| F1-score | 0,9186 | 0,9220 | +0,0034 |
| ROC-AUC | 0,9828 | 0,9842 | +0,0014 |

![Biểu đồ so sánh chỉ số mô hình](./figures/model-metrics.svg)

**Hình 4.2.** So sánh metric Baseline và mô hình tối ưu. Chênh lệch nhỏ; ví dụ Accuracy tăng 0,0030, tương đương 0,30 điểm phần trăm.

Feature importance cao nhất trong báo cáo huấn luyện là `accuracy_per_second` (0,2736), `difficulty_challenge` (0,2394), `confidence_index` (0,1269) và `avg_response_time_ms` (0,1260). Feature importance mô tả mức đóng góp tương đối trong mô hình hiện tại; không chứng minh quan hệ nhân quả.

## 4.3. Kiểm thử phần mềm

Trong kho mã có các unit tests cho SM-2, store, client AI, kiểm tra payload/API, phân loại lỗi Auth, mapping và đồng bộ dữ liệu, lọc từ vựng, transcript matching, leaderboard, XP tuần, streak và bố cục tab. Nhóm cần chạy lại các lệnh tại README và ghi phiên bản môi trường/kết quả đầu ra trước khi chốt báo cáo.

| Ca kiểm thử cần ghi nhận | Kết quả mong đợi | Trạng thái cần điền |
|---|---|---|
| Đánh giá SM-2 với quality ≥ 3 | Tăng repetition, tính interval và due date | [Chạy lại] |
| Đánh giá SM-2 với quality < 3 | Reset repetition và đặt ôn lại gần | [Chạy lại] |
| Payload AI ngoài miền hợp lệ | API từ chối dữ liệu không hợp lệ | [Chạy lại] |
| AI service không sẵn sàng | App thông báo/đánh dấu fallback, không giả làm dự đoán model | [Chạy lại] |
| Transcript trùng/khác mục tiêu | Tính đúng điểm tương đồng văn bản | [Chạy lại] |
| Tài khoản A và B | Không dùng tiến độ của A để khởi tạo B | [Kiểm thử thủ công] |
| Đồng bộ leaderboard | Điểm và thứ hạng thay đổi sau hoạt động học | [Kiểm thử thủ công] |
| Quyền microphone trên thiết bị | Có thể cấp/từ chối quyền và nhận thông báo phù hợp | [Kiểm thử native] |

## 4.4. Kết quả giao diện

Ảnh dưới đây được chụp từ bản web local để minh họa giao diện; chúng không chứng minh luồng native hay dữ liệu cloud:

![Trang chủ LixiLearn](./screenshots/home.png)

**Hình 4.3.** Trang chủ với thông tin tiến độ, streak, XP và mục tiêu ôn tập.

![Kho học từ vựng](./screenshots/study.png)

**Hình 4.4.** Màn hình học từ vựng theo chủ đề.

![Luyện nói](./screenshots/speaking.png)

**Hình 4.5.** Màn hình luyện nói và phản hồi dựa trên transcript.

![Bảng xếp hạng](./screenshots/leaderboard.png)

**Hình 4.6.** Bảng xếp hạng kết nối Firestore; nội dung hiển thị phụ thuộc tài khoản tham gia thực tế.

## 4.5. Đánh giá

Sản phẩm hiện tích hợp được các thành phần chính từ giao diện học, SM-2, service dự đoán, xác thực, đồng bộ tiến độ và xếp hạng. Việc phân tách frontend, AI API và Firebase tạo cấu trúc phù hợp để mở rộng.

Các giới hạn cần nêu rõ:

1. Dataset và nhãn mô phỏng nên metric chưa đại diện cho người học thật; cần dữ liệu có quy trình đồng thuận, ẩn danh và tập kiểm thử độc lập.
2. Transcript matching chịu ảnh hưởng của độ chính xác bộ nhận dạng, môi trường và nền tảng; chưa đánh giá âm vị.
3. XP được tính/gửi từ client nên có thể bị sửa đổi; bảng xếp hạng hiện phù hợp demo học thuật, chưa phải hệ thống chống gian lận.
4. Kiểm thử Firebase trên hai tài khoản, khôi phục tiến độ và nhận dạng trên Android/iOS thật cần nhóm thực hiện và lưu minh chứng.
5. Hiệu năng, khả năng mở rộng, bảo mật triển khai và trải nghiệm người dùng chưa được đánh giá theo thử nghiệm production.

## 4.6. Phân bố dữ liệu và kết quả chi tiết

Trên toàn bộ 5.000 mẫu được sinh, nhãn 1 có 2.431 mẫu (48,62%) và nhãn 0 có 2.569 mẫu (51,38%). Tập kiểm tra 1.000 mẫu sau chia có 514 mẫu lớp 0 và 486 mẫu lớp 1. Hai lớp tương đối cân bằng trong bộ dữ liệu này; do đó Accuracy không bị chi phối quá mạnh bởi một lớp chiếm đa số. Tuy vậy, sự cân bằng mô phỏng không đảm bảo tỷ lệ lớp tương tự trong dữ liệu thật.

Ma trận nhầm lẫn của model artifact hiện tại trên phép chia cố định:

| Thực tế / Dự đoán | Dự đoán 0: cần củng cố | Dự đoán 1: nắm vững |
|---|---:|---:|
| Thực tế 0: cần củng cố | TN = 482 | FP = 32 |
| Thực tế 1: nắm vững | FN = 43 | TP = 443 |

Từ ma trận này, recall của lớp 1 là 443/486 = 0,9115; precision của lớp 1 là 443/(443+32) = 0,9326. Có 75 trường hợp dự đoán sai trong 1.000 mẫu. Những trường hợp sai là kết quả của mô hình trên dữ liệu mô phỏng; không thể chuyển trực tiếp thành 75 người học thật bị dự báo sai.

## 4.7. Feature importance

| Thứ hạng | Đặc trưng | Importance | Tỷ trọng xấp xỉ |
|---:|---|---:|---:|
| 1 | `accuracy_per_second` | 0,2736 | 27,36% |
| 2 | `difficulty_challenge` | 0,2394 | 23,94% |
| 3 | `confidence_index` | 0,1269 | 12,69% |
| 4 | `avg_response_time_ms` | 0,1260 | 12,60% |
| 5 | `difficulty_level` | 0,0707 | 7,07% |
| 6 | `recent_accuracy` | 0,0628 | 6,28% |
| 7 | `consecutive_correct` | 0,0536 | 5,36% |
| 8 | `retention_momentum` | 0,0187 | 1,87% |
| 9 | `review_count` | 0,0162 | 1,62% |
| 10 | `streak` | 0,0121 | 1,21% |

Hai đặc trưng đầu có importance cao nhất trong artifact này. Điều đó phù hợp với quy tắc sinh nhãn, vốn làm accuracy, tốc độ phản hồi và độ khó ảnh hưởng mạnh đến nhãn. Đây là quan hệ trong tập mô phỏng; nó không chứng minh người học thật nên được đánh giá chủ yếu theo tốc độ. Trong bối cảnh học ngôn ngữ, tốc độ có thể phản ánh độ quen thuộc, nhưng cũng có thể bị tác động bởi thiết bị, khả năng đọc, môi trường và cách hiểu câu hỏi.

Importance theo impurity phân bổ mức giảm impurity của các cây, có thể chia nhỏ đóng góp giữa các biến tương quan. `accuracy_per_second` có liên hệ với `recent_accuracy` và `avg_response_time_ms`; `difficulty_challenge` cũng sử dụng độ khó và accuracy. Vì vậy không nên cộng importance thành hệ số nhân quả hoặc diễn giải độc lập.

## 4.8. Kết quả kiểm thử tự động đã chạy

Các lệnh sau được chạy trong phiên hoàn thiện báo cáo:

| Kiểm tra | Kết quả quan sát | Giới hạn |
|---|---|---|
| `npm test` trong `mobile/` | 36 tests passed, 0 failed | Unit tests Node; không phải kiểm thử thiết bị |
| `npx tsc --noEmit` | Hoàn tất không có lỗi | Kiểm tra kiểu tĩnh, không xác nhận runtime |
| `npx expo export --platform web` | Web bundle được export | Build/export, không phải kiểm thử E2E toàn bộ |
| `python -m unittest discover -s tests -v` trong container AI | 8 tests passed | Kiểm thử schema, fallback, model load, CORS và hành động dự đoán |

Lệnh Python chạy trực tiếp trên môi trường host ban đầu thiếu `pydantic`; thay vì cài riêng dependencies lệch cấu hình, nhóm chạy lại trong container AI theo `requirements.txt` và cả 8 test đều đạt. Đây là lý do ưu tiên môi trường Docker nhất quán cho dịch vụ.

Mobile tests bao phủ URL/fallback AI, ánh xạ lỗi Auth, streak theo ngày, XP tuần, tạo và sắp leaderboard, khôi phục snapshot, merge từ vựng, transcript score, thuật toán SM-2, study filters/recommendations, tab layout và store persistence. Báo cáo kiểm thử chỉ kết luận các test đã chạy qua; không suy rộng sang những tích hợp ngoài phạm vi test.

## 4.9. Smoke test giao diện web

Phiên web local được mở ở viewport 1280×960 và lần lượt hiển thị trang chủ, góc học, luyện nói và bảng xếp hạng. Quan sát được:

- Trang chủ hiển thị streak/XP và nút chuyển tới góc học.
- Góc học hiển thị tổng 93 thẻ, 85 thẻ mới, 5 thẻ cần ôn và 3 thẻ đã học trong state của phiên chụp; bốn chủ đề có số lượng 24/23/23/23.
- Chế độ luyện nói hiển thị từ mục tiêu, phiên âm và nút microphone. Phiên này không cấp quyền/thu âm nên không phải kết quả thử nghiệm speech recognition.
- Tab leaderboard nhận được bốn entry và hiển thị top tuần. Đây là snapshot dữ liệu Firestore tại thời điểm chụp; danh sách có thể thay đổi. Ảnh không hiển thị email hay UID.

Các ảnh lưu trong `screenshots/` dùng để minh họa giao diện desktop. Đây là smoke test theo màn hình, không phải kiểm tra mọi nút, quy trình Auth, đồng bộ hai thiết bị hoặc trải nghiệm Android/iOS.

## 4.10. Ma trận kiểm thử chức năng chi tiết

| ID | Tiền đề / thao tác | Kết quả mong đợi | Nhóm test | Trạng thái |
|---|---|---|---|---|
| T01 | Quality = 5, repetition = 0 | Interval 1 ngày, repetition tăng | Unit SM-2 | Automated |
| T02 | Quality ≥ 3, repetition = 1 | Interval 6 ngày | Unit SM-2 | Automated |
| T03 | Quality < 3 | Reset repetition, due sau 1 ngày | Unit SM-2 | Automated |
| T04 | Quality ngoài 0–5 hoặc số không nguyên | Ném RangeError | Unit SM-2 | Automated |
| T05 | Ease factor sau cập nhật <1,3 | Clamp về 1,3 | Unit SM-2 | Automated |
| T06 | Có review trong tuần hiện tại | XP tuần cộng đúng event | Unit leaderboard | Automated |
| T07 | Event ở tuần trước hoặc tương lai | Không cộng vào XP tuần | Unit leaderboard | Automated |
| T08 | Trả lời thêm nhiều lần cùng ngày | Streak không bị tăng lặp | Unit gamification | Automated |
| T09 | Ngày hoạt động ngay hôm trước | Streak tăng theo quy tắc ngày | Unit gamification | Automated |
| T10 | Mất nhiều ngày giữa hai lần hoạt động | Streak bắt đầu lại | Unit gamification | Automated |
| T11 | API URL có slash cuối | URL được chuẩn hóa | Unit AI client | Automated |
| T12 | URL không hợp lệ / protocol sai | Cấu hình bị từ chối, fallback rõ | Unit AI client | Automated |
| T13 | API request timeout | Trả offline fallback có source riêng | Unit AI client | Automated |
| T14 | API trả model_version RandomForest | Source được phân loại model | Unit AI client | Automated |
| T15 | difficulty ngoài 1–3 | FastAPI validation error | Unit AI API | Automated |
| T16 | accuracy ngoài 0–1 | FastAPI validation error | Unit AI API | Automated |
| T17 | response time bằng 0 hoặc >60.000 | FastAPI từ chối | Unit AI API | Automated |
| T18 | Model không nạp được | Log an toàn, endpoint dùng heuristic | Unit AI API | Automated |
| T19 | Model đã nạp | DataFrame dùng đúng thứ tự feature | Unit AI API | Automated |
| T20 | Xác suất model <0,50 | Action `review_now` | Unit AI API | Automated |
| T21 | Xác suất model ≥0,85 | Action `challenge_mode` | Unit AI API | Automated |
| T22 | Xác suất nằm giữa hai ngưỡng | Action `normal_schedule` | Unit AI API | Automated |
| T23 | Transcript rỗng | Điểm 0, không đạt thưởng | Unit speech | Automated |
| T24 | Transcript đúng hoàn toàn | Điểm 100 | Unit speech | Automated |
| T25 | Transcript chỉ khác một ký tự | Khoảng cách/điểm được tính | Unit speech | Automated |
| T26 | Tên Auth lỗi phổ biến | Mã lỗi map thông báo phù hợp | Unit Auth | Automated |
| T27 | Schema learner không đúng version | Parser từ chối | Unit sync mapping | Automated |
| T28 | Tài khoản khác UID | State local không được dùng khởi tạo | Unit sync mapping | Automated |
| T29 | Thêm vocabulary ID mới | Thẻ mới được merge | Unit vocabulary/sync | Automated |
| T30 | ID card đã tồn tại có lịch SRS | Interval/repetition cũ được giữ | Unit vocabulary/sync | Automated |
| T31 | Firestore signup/login thành công | UID đúng, document đúng owner | Manual integration | Chưa ghi nhận |
| T32 | Hai tài khoản trên cùng browser/thiết bị | Tiến độ không rò sang tài khoản kia | Manual integration | Chưa ghi nhận |
| T33 | Leaderboard được cập nhật bởi user thứ hai | Snapshot hiển thị điểm mới | Manual integration | Đã thấy dữ liệu ở smoke screenshot; cần lặp lại có biên bản |
| T34 | Từ chối quyền microphone | Thông báo rõ, không cấp XP | Manual native | Chưa chạy trong phiên này |
| T35 | Cấp quyền microphone trên Android dev build | Recognition trả transcript final | Manual native | Chưa ghi nhận |
| T36 | Giao diện tại viewport 320px | Tab không tràn và có accessibility labels | Responsive | Có test trong repo; cần chạy lại/lưu ảnh |

Trạng thái “Automated” ở bảng chỉ áp dụng cho test tự động đã có trong repo và đã chạy trong phiên này; các dòng manual không được coi là đạt. Dòng T33 ghi nhận ảnh chụp đã thấy dữ liệu realtime, nhưng chưa bao gồm thao tác tạo điểm mới và xác nhận nó cập nhật qua hai phiên.

## 4.11. Đe dọa tới tính hợp lệ của kết quả

### Tính hợp lệ cấu trúc

Khái niệm “nắm vững” được chuyển thành nhãn do generator quy định, không được đo bằng bài kiểm tra độc lập. Nếu nhãn không tương đương mục tiêu học thuật, metric đo đúng một bài toán mô phỏng khác với mục tiêu ứng dụng. Cần xác định định nghĩa mastery trước khi thu dữ liệu thật.

### Tính hợp lệ nội tại

Các đặc trưng và nhãn được sinh bởi cùng một kịch bản xác suất, nên mô hình kiểm tra khả năng khôi phục logic generator. Chia ngẫu nhiên theo hàng không tách người học, phiên học hoặc thẻ; nếu dữ liệu thật có các mẫu tương quan trong cùng một người, cần split theo learner/session để ước lượng khả năng tổng quát hóa tốt hơn.

### Tính hợp lệ ngoại tại

Dữ liệu synthetic không đại diện đa dạng về trình độ, ngôn ngữ mẹ đẻ, thiết bị, môi trường, thói quen, độ khó từ và mục tiêu học. Không thể suy rộng kết quả sang một lớp học hoặc ứng dụng công khai nếu chưa kiểm thử dữ liệu độc lập.

### Tính hợp lệ kết luận

Chênh lệch baseline–optimized nhỏ. Không có khoảng tin cậy, kiểm định thống kê, calibration curve hoặc phân tích lỗi theo nhóm người dùng. Vì vậy báo cáo kết luận rằng quá trình tối ưu có cải thiện các metric trên holdout cụ thể, không kết luận cải thiện có ý nghĩa thống kê hoặc giáo dục.

## 4.12. Đề xuất nghiên cứu tiếp theo với người học

1. Xác định mục tiêu đo được, ví dụ tỷ lệ nhớ đúng sau 1 ngày/7 ngày thay vì một nhãn tổng hợp không định nghĩa.
2. Viết thông báo thu thập dữ liệu, mục đích, thời hạn lưu, quyền rút lui và xin đồng thuận theo quy định của đơn vị.
3. Thu tối thiểu các biến cần thiết; tránh thu email/UID vào bộ huấn luyện nếu không cần, thay bằng mã giả danh.
4. Định nghĩa một đơn vị dữ liệu nhất quán: một lần trả lời của một card trong một session, kèm nhãn quan sát có quy trình.
5. Tách train/test theo người học hoặc thời gian để hạn chế rò rỉ và đo tổng quát hóa.
6. So sánh baseline đơn giản với Random Forest, báo cáo confusion matrix, metric theo lớp, calibration và khoảng tin cậy.
7. Thực hiện pilot với kịch bản định trước; không điều chỉnh ngưỡng sau khi xem test set.
8. Đánh giá cả chất lượng dự đoán lẫn UX: số lần hoàn thành, độ bền streak, tỷ lệ quay lại, phản hồi người học.
9. Công bố rõ cỡ mẫu, tiêu chí chọn mẫu, thiếu dữ liệu, thay đổi quy trình và giới hạn.

Kế hoạch này là hướng nghiên cứu, không phải tuyên bố rằng dữ liệu người học đã được thu thập.

# KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Đề tài đã xây dựng LixiLearn với kho flashcard theo chủ đề, lịch ôn SM-2, theo dõi tiến độ, gợi ý từ Random Forest qua FastAPI, đồng bộ Firebase, luyện nói dựa trên transcript và cơ chế gamification. Pipeline học máy có baseline, feature engineering, tìm siêu tham số 5-fold và báo cáo metric trên dữ liệu mô phỏng.

Trong phạm vi hiện tại, kết quả chứng minh khả năng tích hợp kỹ thuật giữa ứng dụng đa nền tảng, dịch vụ AI và Firebase; chưa chứng minh hiệu quả sư phạm hoặc năng lực tổng quát hóa trên người học thật. Các hướng tiếp tục:

- Thực hiện kiểm thử thủ công signup/login, khôi phục tiến độ, cách ly hai tài khoản, leaderboard và microphone trên thiết bị thật.
- Thu thập hoặc tìm bộ dữ liệu học tập có nguồn gốc/giấy phép rõ ràng, ẩn danh, chia tập độc lập theo người dùng và đánh giá lại mô hình.
- Thử nghiệm pronunciation assessment dựa trên âm thanh/âm vị nếu yêu cầu đề tài cần đánh giá phát âm thực.
- Chuyển xác minh XP và chống gian lận sang backend tin cậy nếu cần triển khai công khai.
- Hoàn thiện logging, monitoring, HTTPS, cấu hình phát hành và quy trình xóa dữ liệu/tài khoản.
- Thử nghiệm khả năng sử dụng với người học, đo mức độ hoàn thành bài, duy trì học tập và thu thập phản hồi có đồng thuận.

# TÀI LIỆU THAM KHẢO

1. SuperMemo. *The SM-2 algorithm*. https://www.supermemo.com/en/archives1990-2015/english/ol/sm2
2. Scikit-learn Developers. *RandomForestClassifier*. https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html
3. Scikit-learn Developers. *GridSearchCV*. https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html
4. Firebase. *Cloud Firestore documentation*. https://firebase.google.com/docs/firestore
5. Firebase. *Firebase Authentication documentation*. https://firebase.google.com/docs/auth
6. Expo. *Expo Speech*. https://docs.expo.dev/versions/latest/sdk/speech/
7. React Native. *React Native documentation*. https://reactnative.dev/docs/getting-started
8. Levenshtein, V. I. (1966). Binary codes capable of correcting deletions, insertions, and reversals. *Soviet Physics Doklady*, 10(8), 707–710.
9. Đề cương Đồ án Chuyên ngành 2 của nhóm: *Xây dựng hệ thống học tiếng Anh cá nhân hóa sử dụng mô hình AI*, tài liệu nội bộ do nhóm cung cấp.
10. FastAPI. *FastAPI documentation*. https://fastapi.tiangolo.com/
11. Expo. *Expo Speech Recognition*. https://github.com/jamsch/expo-speech-recognition

# PHỤ LỤC A. CẤU TRÚC SOURCE CODE

| Thư mục/tệp | Vai trò |
|---|---|
| `mobile/src/screens/` | Các màn hình ứng dụng |
| `mobile/src/store/` | Trạng thái người học và persistence |
| `mobile/src/services/` | Firebase, AI API, đồng bộ tiến độ và xếp hạng |
| `mobile/src/utils/` | SM-2, streak, lọc và đánh giá transcript |
| `mobile/src/constants/` | Chủ đề và flashcard |
| `ai-service/generate_dataset.py` | Sinh dataset mô phỏng |
| `ai-service/train.py` | Feature engineering, huấn luyện và đánh giá |
| `ai-service/main.py` | FastAPI health/predict endpoints |
| `firestore.rules` | Quy tắc truy cập Firestore |

# PHỤ LỤC B. LỆNH KIỂM TRA

Chạy từ các thư mục tương ứng và lưu toàn bộ kết quả để bổ sung ngày chạy, phiên bản công cụ và trạng thái vào báo cáo:

```powershell
Set-Location mobile
npm test
npx tsc --noEmit
npx expo export --platform web
Set-Location ..\ai-service
python -m unittest discover -s tests -v
```

Sau đó cần kiểm tra thủ công Firebase/thiết bị theo checklist trong README của dự án; không thay thế kiểm thử thực tế bằng ảnh giao diện web.

# PHỤ LỤC C. TỪ ĐIỂN DỮ LIỆU

## C.1. Dữ liệu hồ sơ người học

| Trường | Kiểu logic | Nguồn tạo | Quy tắc sử dụng |
|---|---|---|---|
| `id` | string | Firebase UID hoặc mã local demo | Không dùng email thay khóa; xác định owner |
| `name` | string | Người dùng nhập/displayName | Hiển thị trong app và leaderboard sau khi giới hạn độ dài |
| `email` | string | Firebase Auth | Thông tin hồ sơ; không đưa vào entry leaderboard |
| `xp` | số nguyên không âm | Store cộng theo lượt | Tổng điểm hoạt động trong state hiện tại |
| `level` | số nguyên | Store/domain logic | Nhãn tiến trình; cần kiểm tra công thức nếu muốn mô tả cách lên cấp |
| `streak` | số nguyên không âm | Tiện ích gamification | Ngày hoạt động liên tiếp, giới hạn tăng tối đa theo quy tắc ngày |
| `lastActiveDate` | ISO date string | Thời điểm tương tác | Dùng tính streak; phụ thuộc múi giờ |

Trạng thái hiện lưu profile trong một document cloud dưới `profile`, còn `id` được suy ra từ document ID khi map về app. Khi tạo bản sao lưu hoặc xuất dữ liệu phục vụ nghiên cứu, cần bỏ credential và cân nhắc tách email khỏi tập phân tích.

## C.2. Dữ liệu flashcard

| Trường | Kiểu logic | Vai trò | Kiểm tra/ghi chú |
|---|---|---|---|
| `id` | string | Định danh card ổn định | Dùng merge từ vựng và cập nhật đúng card |
| `word` | string | Từ/cụm từ tiếng Anh | Tìm kiếm và nội dung mặt trước |
| `phonetic` | string | Phiên âm hiển thị | Chuỗi nội dung, không dùng làm nhãn phát âm |
| `meaningVi` | string | Nghĩa tiếng Việt | Hiển thị mặt sau và tìm kiếm |
| `exampleEn` | string | Ví dụ tiếng Anh | Hiển thị/được xét khi tìm kiếm |
| `exampleVi` | string | Bản dịch ví dụ | Nội dung học tập |
| `difficulty` | enum | easy/medium/hard | Ánh xạ thành mức 1/2/3 gửi AI |
| `topic` | string | ID chủ đề | Dùng lọc theo nhóm nội dung |
| `interval` | số nguyên không âm | Chu kỳ hiện tại theo ngày | Đầu vào SM-2 |
| `repetition` | số nguyên không âm | Lượt nhớ liên tiếp | 0 được coi là thẻ mới trong filter hiện tại |
| `easeFactor` | number | Hệ số tăng chu kỳ | Không nhỏ hơn 1,3 sau tính toán |
| `dueDate` | ISO date string | Hạn ôn dự kiến | So với thời gian hiện tại |
| `audioUrl` | optional string | URL audio nếu có | Không bắt buộc cho mọi card |

Flashcard content được khởi tạo từ nguồn tĩnh trong mobile; trạng thái thẻ người học được lưu cùng object trong snapshot. Tạo ID bất biến là điều kiện quan trọng: đổi ID có thể khiến hệ thống coi thẻ cũ là thẻ mới và không nối được lịch ôn.

## C.3. ReviewStat và XPEvent

`ReviewStat` gồm `quality` (đánh giá 0–5) và `responseTimeMs` (thời gian phản hồi tính mili giây). Store chỉ giữ một cửa sổ gần đây tối đa mười mục để lấy recent accuracy và average response time. Trong luồng review, review hiện tại được ghi trước khi lấy accuracy dùng gửi AI; vì vậy feature gần đây có thể đã bao gồm lượt vừa trả lời.

`XPEvent` gồm `amount` và `createdAt` ISO string. Tính XP tuần duyệt event history, bỏ timestamp không parse được, bỏ thời điểm ngoài khoảng từ đầu tuần tới thời điểm tham chiếu và cộng phần còn lại. Nếu event history bị cắt bớt trên client, tổng XP tuần có thể thấp hơn nếu một tuần có hơn giới hạn sự kiện giữ lại; giới hạn hiện tại nhằm kiểm soát kích thước state và nên được cân nhắc theo cách dùng thực tế.

## C.4. LearnerCloudDocument

| Thành phần | Cấu trúc |
|---|---|
| `schemaVersion` | số nguyên, hiện là 1 |
| `profile.name` | string |
| `profile.email` | string |
| `profile.streak` | số nguyên không âm |
| `profile.xp` | số nguyên không âm |
| `profile.level` | số nguyên không âm |
| `profile.lastActiveDate` | string |
| `progress.cards` | mảng Flashcard đã validate |
| `progress.selectedTopic` | string |
| `progress.recentReviews` | mảng ReviewStat |
| `progress.consecutiveCorrect` | số nguyên không âm |
| `progress.xpHistory` | mảng XPEvent |
| `updatedAt` | Firestore server timestamp ở lớp sync, không nằm trong payload domain serialize |

Parser yêu cầu `schemaVersion` đúng 1 và các nhóm profile/progress có đúng kiểu. Thay đổi schema cần thêm đường migrate hoặc tăng version; nếu chỉ đổi interface TypeScript mà không xử lý document cũ, ứng dụng có thể không khôi phục được tiến độ đã lưu.

## C.5. PredictionPayload và PredictionResponse

Request có tám trường: user ID, card ID, mức khó, accuracy, response time, consecutive correct, streak và review count. Response server có sáu trường: card ID, success probability, predicted outcome, recommended action, model version và key factor. Client thêm source để ghi nhận model/service/offline fallback.

Trường `user_id` giúp gắn ngữ cảnh request nhưng endpoint hiện không xác thực Firebase token hay truy vấn hồ sơ. Không gửi email, mật khẩu, Firebase ID token hoặc thông tin cá nhân không cần thiết trong các ví dụ/báo cáo. API hiện không lưu request/response vào cơ sở dữ liệu.

## C.6. LeaderboardEntry và cách tính hạng

| Trường | Ý nghĩa | Dùng ở query |
|---|---|---|
| `id` | UID (document ID, không được serialize vào public data fields) | Nhận diện entry hiện tại |
| `displayName` | Tên hiển thị tối đa 60 ký tự | Bảng/podium |
| `totalXp` | Tổng XP | Toàn khóa |
| `weeklyXp` | XP từ đầu tuần hiện tại | Tuần |
| `streak` | Số ngày streak hiện có | Thống kê phụ |
| `weekKey` | Ngày đầu tuần dạng `yyyy-mm-dd` | Lọc tuần |

Trong Firestore, ID document vẫn là UID; mô tả “không chứa UID trong fields công khai” không có nghĩa UID không tồn tại trong document path. Quyền truy cập và cách UI trình bày phải được phân biệt với dữ liệu document ID.

# PHỤ LỤC D. QUY TRÌNH KIỂM THỬ THỦ CÔNG

> Các bước dưới đây là checklist để nhóm thực hiện và ghi biên bản. Các mục chưa có kết quả được để trạng thái “Chưa chạy”, không tự điền Đạt.

## D.1. Kiểm tra đăng ký và đăng nhập

1. Mở bản web/native ở môi trường được cấu hình Firebase.
2. Thử để trống email/mật khẩu, ghi lại thông báo và xác nhận không gửi request.
3. Thử đăng ký thiếu tên và mật khẩu ngắn; xác nhận validation phía client.
4. Dùng email test do nhóm kiểm soát để đăng ký, ghi lại UID ở console nhưng che email trong ảnh.
5. Đăng xuất rồi đăng nhập đúng; xác nhận Auth state khôi phục.
6. Đăng nhập với mật khẩu sai; ghi thông báo, không chụp hoặc ghi mật khẩu.
7. Gửi reset password tới mailbox test, xác nhận email nhận được.
8. Thử mất mạng trong lúc login; ghi nhận trạng thái UI và khả năng thử lại.
9. Ghi loại thiết bị, nền tảng, phiên bản build, thời gian chạy và kết quả.

## D.2. Kiểm tra cách ly hai tài khoản

1. Trên tài khoản A, học/ôn một thẻ, đổi chủ đề, tạo XP và chờ Cloud Sync hiển thị “Đã đồng bộ”.
2. Mở Firebase Console và xác nhận document `users/{uidA}` thay đổi; không sao chép email/token vào báo cáo.
3. Đăng xuất theo nút trong Profile để ứng dụng flush learner sync trước khi signOut.
4. Đăng nhập tài khoản B; kiểm tra user name, XP, streak, due date và selected topic.
5. Xác nhận dữ liệu B rỗng/khởi tạo riêng, không dùng thẻ có lịch từ A nếu B chưa học.
6. Đăng xuất B rồi đăng nhập lại A; xác nhận tiến độ A được khôi phục.
7. Lặp lại luồng khi offline/online nếu có thể; ghi riêng trường hợp cache và trạng thái sync error.

**Minh chứng:** bảng hai UID đã rút gọn/ẩn danh, ảnh trước/sau đã che email, checklist có ngày và người kiểm thử. Không đưa service account/private key vào tài liệu.

## D.3. Kiểm tra lưu và khôi phục SM-2

1. Chọn card mới, ghi interval/repetition/EF/dueDate trước khi đánh giá.
2. Chọn quality thấp hơn 3; xác nhận repetition reset và due date sau một ngày theo logic.
3. Chọn lại card, trả lời đạt; kiểm tra interval theo lần đầu hoặc tiếp theo.
4. Đóng/mở app hoặc refresh web; xác nhận state persist cục bộ.
5. Có mạng và chờ cloud sync; đăng nhập cùng tài khoản ở phiên khác để xác nhận dữ liệu cloud.
6. Kiểm tra đổi chủ đề không reset lịch SRS của các card khác.
7. Lặp lại trên card được thêm mới sau cập nhật vocabulary để đảm bảo card cũ giữ tiến độ.

**Lưu ý:** due date có thể phụ thuộc timezone; ghi múi giờ thiết bị và thời gian test. Không suy luận chỉ từ nhãn “đã học”; đối chiếu trực tiếp trường trong UI/test/store.

## D.4. Kiểm tra bộ lọc kho học

1. Ghi tổng số card và phân bố từng chủ đề từ giao diện.
2. Chọn lần lượt bốn topic; xác nhận count và list chỉ chứa topic được chọn.
3. Chuyển All/New/Due/Learned; so số lượng chip với kết quả list.
4. Tìm kiếm một từ tiếng Anh chính xác; xác nhận có kết quả.
5. Tìm kiếm không dấu/chuỗi tiếng Việt trong nghĩa; xác nhận normalize đúng.
6. Tìm một chuỗi không tồn tại; xác nhận empty state.
7. Chạm một row, xác nhận card mở đúng ở flashcard mode.
8. Đổi topic trong khi đã chọn card; xác nhận gợi ý cũ/mặt lật được reset.

## D.5. Kiểm tra AI request và fallback

1. Kiểm tra AI service health endpoint và `model_loaded`.
2. Dùng payload hợp lệ không chứa dữ liệu định danh thật.
3. Gửi payload sai difficulty/accuracy/response time; xác nhận HTTP validation error.
4. Khi API hoạt động và model loaded, kiểm tra response version bắt đầu bằng RandomForest.
5. Tạm dừng service hoặc cấu hình URL test không truy cập được; xác nhận app đánh dấu offline fallback.
6. Khởi chạy service không có model trong môi trường thử nghiệm; xác nhận heuristic có version tương ứng.
7. Đối chiếu `success_probability` với action: dưới 0,50, 0,50 đến dưới 0,85, từ 0,85.
8. Học thêm thẻ kế tiếp; xác nhận recommendation có ảnh hưởng tới thứ tự nếu có đủ card.
9. Ghi log status/version/source, không chỉ chụp một phần card kết quả.

## D.6. Kiểm tra leaderboard

1. Đăng nhập tài khoản A và học một số card để tạo XP event.
2. Chờ publish; kiểm tra document `leaderboard/{uidA}` có tên, weeklyXP, totalXP, streak, weekKey.
3. Đăng nhập B ở phiên khác và tạo điểm, theo dõi realtime ở A.
4. Chọn tuần/toàn khóa và xác nhận sort theo trường đúng.
5. Tạo điểm bằng nhau nếu kịch bản test cho phép; ghi nhận tie-break theo displayName.
6. Kiểm tra state rỗng, loading và lỗi index/quyền.
7. Xác nhận document leaderboard không có email trong fields.
8. Không sửa trực tiếp Firestore để tạo điểm giả trong kết quả demo nếu không ghi rõ đó là fixture.

## D.7. Kiểm tra luyện nói native

1. Tạo development build đúng cấu hình, không dùng Expo Go để kết luận native module.
2. Thử trên thiết bị thật với quyền microphone đã từ chối, sau đó cấp quyền.
3. Thử môi trường yên tĩnh và môi trường có tạp âm; ghi riêng transcript và score.
4. Thử nói đúng, bỏ trống, sai từ và từ mục tiêu dài/ngắn.
5. Xác nhận không nhận thưởng nếu transcript rỗng hoặc kết quả dưới ngưỡng 70%.
6. Xác nhận chỉ nhận một lần +20 XP mỗi lượt đạt ngưỡng.
7. Ghi rõ model/service nhận dạng, locale, thiết bị, OS và điều kiện mạng.
8. Không gọi kết quả là phoneme-level assessment; chỉ là transcript matching.

## D.8. Mẫu biên bản một test

| Trường | Nội dung cần ghi |
|---|---|
| Test ID / tên | Mã theo ma trận hoặc kịch bản mới |
| Ngày giờ | Bao gồm timezone |
| Người thực hiện | Thành viên kiểm thử |
| Commit/version | Hash hoặc version build |
| Thiết bị/nền tảng | OS, model, browser, viewport |
| Tài khoản | Mã giả danh/UID đã che |
| Tiền điều kiện | Dữ liệu/trạng thái cần chuẩn bị |
| Các bước | Các hành động theo thứ tự |
| Expected | Kết quả dự kiến |
| Actual | Kết quả quan sát, không diễn giải |
| Status | Pass / Fail / Blocked / Not run |
| Evidence | Tên ảnh/log đã rà soát PII |
| Ghi chú | Môi trường, lỗi mạng, sai khác |

# PHỤ LỤC E. QUY TRÌNH TÁI LẬP THỰC NGHIỆM AI

## E.1. Khóa môi trường

Ghi phiên bản Python 3.11, Docker Engine, Docker Compose, scikit-learn, numpy, pandas, FastAPI, Pydantic và hệ điều hành. Dependency versions được pin trong `ai-service/requirements.txt`; cần chạy trong container để tránh dùng bản thư viện ngẫu nhiên trên máy host. Ghi checksum của CSV/model nếu muốn bảo đảm artifact không bị thay trong quá trình chấm.

## E.2. Tạo dữ liệu

Hàm sinh dữ liệu sử dụng `random_state=42` và mặc định 5.000 mẫu. Tỷ lệ độ khó được chọn theo [0,30; 0,45; 0,25]. Accuracy lấy từ Beta(5,2), cắt vào [0,1] với ngưỡng tối thiểu 0,1. Response time lấy gamma(shape=3, scale=1000)+800 ms, cắt trong 800–10.000 ms. Consecutive correct lấy Poisson(lambda=2,5) rồi clip 0–10; streak lấy exponential(scale=5), chuyển integer rồi clip 0–30; review_count là số nguyên từ 1 đến 15.

Logit của nhãn:

\[
z=3.5a-0.00035t+0.25c-0.65(d-1)+0.04\log(1+s)+0.08\log(1+r)-1.5
\]

trong đó \(a\) là accuracy, \(t\) là response time mili giây, \(c\) là số đúng liên tiếp, \(d\) là difficulty, \(s\) là streak, \(r\) là review count. Generator lấy sigmoid của z, cộng nhiễu chuẩn độ lệch 0,05, clip xác suất vào [0,1] và gán nhãn 1 khi noisy probability ≥0,5.

Các tham số generator là định nghĩa của bộ mô phỏng; chúng không được ước lượng từ dữ liệu thực. Khi thay dataset, phải giữ metadata về nguồn, phiên bản, giấy phép, phương pháp gán nhãn và cách xử lý thiếu dữ liệu.

## E.3. Huấn luyện

1. Đọc CSV và xác nhận 5.000 dòng, 7 cột trước feature engineering.
2. Tính bốn feature bổ sung bằng các công thức đã trình bày.
3. Tách target `success_outcome`; còn lại có 10 predictor.
4. Tạo holdout test 20%, `random_state=42`, `stratify=y`.
5. Huấn luyện baseline `RandomForestClassifier(n_estimators=50, random_state=42)`.
6. Đánh giá baseline trên holdout test.
7. Chạy 48 tổ hợp grid; 5 folds cho mỗi tổ hợp tạo 240 lượt fit trên training data.
8. Tối ưu theo F1, lấy estimator tốt nhất.
9. Đánh giá estimator tối ưu trên cùng holdout test; không dùng test để chọn tham số.
10. Xuất `model.pkl` gồm model, feature names, best params, metrics; xuất `evaluation_report.json` gồm bảng comparison và feature importance.

Thứ tự feature names được lưu để API dựng DataFrame đúng như lúc huấn luyện. Khi tái lập, phải dùng đúng dataset và dependencies để so sánh metric. Sai số phiên bản thư viện hoặc CSV khác nội dung có thể làm kết quả khác dù seed giống nhau.

## E.4. API smoke test

Sau khi chạy service, kiểm tra health response gồm `status`, `model_loaded`, `model_type` và `features_count`. Nếu `model_loaded=false`, không ghi nhận test dự đoán là Random Forest. Gửi payload minh họa không chứa thông tin cá nhân; lưu response version/source. Có thể dùng trang OpenAPI `/docs` để thử request và quan sát schema.

## E.5. Cấu trúc artifact thực nghiệm

| Artifact | Mục đích | Có thể tái tạo? |
|---|---|---|
| `dataset.csv` | Dữ liệu tổng hợp phục vụ train | Có, bằng generator với seed |
| `model.pkl` | Random Forest tối ưu đã serialize | Có, bằng train pipeline |
| `evaluation_report.json` | Metric, best params, importance | Có, bằng train pipeline |
| `main.py` | Inference endpoint và fallback | Source hiện tại |
| Docker image | Môi trường API và dependencies | Có thể build lại từ Dockerfile |

Không nên xem `model.pkl` là “AI đã học từ người học thật”; artifact chỉ phản ánh dữ liệu đã dùng để train.

# PHỤ LỤC F. KỊCH BẢN DEMO BẢO VỆ

Kịch bản dưới đây có thể thực hiện trong 7–10 phút. Nhóm nên tập trước và dùng tài khoản test riêng; tránh hiển thị email cá nhân, Firebase console secrets hoặc `.env.local`.

| Thời lượng | Thao tác | Thông điệp cần trình bày |
|---|---|---|
| 0:00–0:45 | Giới thiệu mục tiêu và sơ đồ kiến trúc | App, Firebase, AI API là ba phần khác nhau |
| 0:45–1:30 | Trang chủ và tiến độ | XP/streak là gamification, không phải đánh giá năng lực chuẩn hóa |
| 1:30–3:00 | Góc học: lọc chủ đề, chuyển Từ mới/Cần ôn, mở Duyệt từ vựng và tìm kiếm | 93 từ thuộc bốn chủ đề; người học có quyền xem toàn kho |
| 3:00–4:00 | Trả lời một card, mở nghĩa và chọn chất lượng | Minh họa interval/repetition thay đổi theo SM-2 |
| 4:00–5:00 | Mở thẻ phân tích AI hoặc API docs | Nêu rõ model/fallback và xác suất mô phỏng |
| 5:00–5:50 | Luyện nói: phát mẫu, thử nhận diện nếu thiết bị sẵn sàng | Kết quả hiện là text similarity, không phải chấm âm vị |
| 5:50–6:45 | Bảng vàng tuần/toàn khóa | Dữ liệu đọc Firestore; entry phụ thuộc người dùng thực tế |
| 6:45–7:30 | Góc riêng và trạng thái sync | Nêu account-specific snapshot và status |
| 7:30–9:00 | Trình bày pipeline/model metrics | Dataset 5.000 mẫu mô phỏng, 80/20 split, GridSearch 5-fold |
| 9:00–10:00 | Giới hạn và hướng phát triển | Kiểm thử native/user study và dữ liệu thực còn cần làm |

## F.1. Câu trả lời ngắn cho câu hỏi thường gặp

**Vì sao Random Forest đạt metric cao?** Nhãn được sinh bởi một quy tắc dựa trên chính các đặc trưng đầu vào. Mô hình tái tạo phân phối synthetic; không thể dùng điểm này làm hiệu năng thực tế.

**AI có quyết định lịch SRS không?** SM-2 cập nhật interval dựa trên quality của người học. AI gợi ý action để ưu tiên thẻ tiếp theo; hai cơ chế có vai trò khác nhau.

**Ứng dụng chấm phát âm như thế nào?** Hiện nhận transcript bằng speech recognition rồi so chuỗi bằng Levenshtein. Chưa phân tích âm vị.

**Leaderboard có thật không?** Query đọc Firestore realtime theo UID entries; dữ liệu xuất hiện tùy tài khoản tham gia. Điểm hiện do client gửi nên chưa chống gian lận.

**Ứng dụng đã chạy native chưa?** Web export đã được kiểm tra; native speech recognition cần development build và thử trên thiết bị thật. Chỉ tuyên bố các nền tảng đã kiểm thử khi có biên bản.

# PHỤ LỤC G. TỪ ĐIỂN THUẬT NGỮ BỔ SUNG

| Thuật ngữ | Giải thích trong phạm vi đề tài |
|---|---|
| Accuracy | Tỷ lệ tổng thể dự đoán đúng trên tập đánh giá |
| Activity streak | Số ngày hoạt động liên tiếp theo quy tắc ứng dụng |
| API fallback | Kết quả dự phòng khi model/API không sẵn sàng; phải được phân biệt với inference thật |
| Baseline | Mô hình đối chứng trước tối ưu; ở đây là Random Forest 50 cây |
| Bootstrap | Lấy mẫu có hoàn lại để tạo tập huấn luyện cho từng cây |
| Cloud snapshot | Bản trạng thái người học được lưu trên Firestore |
| Confusion matrix | Bảng đối chiếu lớp thật và lớp dự đoán |
| Cross-validation | Chia training set thành folds để đánh giá cấu hình |
| Due card | Thẻ đã tới hoặc quá ngày ôn |
| Ease factor | Hệ số điều chỉnh khoảng ôn của SM-2 |
| Feature | Biến đầu vào của mô hình |
| Feature engineering | Tạo biến mới từ các biến quan sát |
| Feature importance | Ước lượng mức đóng góp tương đối của feature trong model |
| Fallback heuristic | Công thức dự phòng được dùng khi không có model artifact |
| Firestore Rules | Quy tắc kiểm soát quyền đọc/ghi tài liệu |
| GridSearchCV | Tìm kiếm exhaustive trên lưới tham số với cross-validation |
| Holdout test | Phần dữ liệu tách riêng dùng đánh giá cuối |
| Interval | Số ngày dự kiến tới lần ôn tiếp theo |
| Levenshtein distance | Số thao tác chèn/xóa/thay ký tự tối thiểu giữa hai chuỗi |
| Micro-learning | Chia nội dung học thành đơn vị nhỏ, phiên ngắn |
| Model artifact | Tệp model đã serialize để tải khi service chạy |
| Normalization | Chuẩn hóa chuỗi để giảm ảnh hưởng chữ hoa/dấu trong tìm kiếm |
| Precision | Trong dự đoán dương, tỷ lệ dự đoán dương thật |
| Recall | Trong lớp dương thật, tỷ lệ được dự đoán đúng |
| Repetition | Số lần trả lời liên tiếp đạt ngưỡng quality |
| REST | Phong cách API qua tài nguyên/HTTP |
| ROC-AUC | Diện tích dưới đường cong ROC, đo khả năng phân biệt |
| Snapshot listener | Subscription nhận thay đổi document theo thời gian |
| Synthetic data | Dữ liệu được sinh bằng quy tắc, không thu trực tiếp từ người thật |
| Transcript | Văn bản được hệ thống nhận dạng từ lời nói |
| UID | Định danh tài khoản Firebase |
| Weekly XP | XP event nằm từ đầu tuần đến thời điểm tính |
| XP | Điểm hoạt động/gamification của ứng dụng |

# PHỤ LỤC H. DANH SÁCH MINH CHỨNG VÀ VIỆC CẦN HOÀN THIỆN

| Hạng mục | Minh chứng cần chèn | Chủ sở hữu | Trạng thái |
|---|---|---|---|
| Trang bìa | Tên, MSSV, lớp, GVHD, ngày nộp | Nhóm | Cần điền |
| Nhận xét GVHD | Trang ký/nhận xét theo mẫu khoa | GVHD | Cần bổ sung |
| Firebase Auth | Ảnh signup/login đã che thông tin cá nhân | Nhóm | Chưa ghi nhận |
| Account isolation | Hai tài khoản, hai tiến độ độc lập | Nhóm | Cần kiểm thử thủ công |
| Firestore sync | Snapshot, `updatedAt`, status ready | Nhóm | Cần lưu minh chứng |
| AI API | Health response và payload/response demo | Nhóm | Cần chụp lại nếu cần |
| Kết quả test | Log 36 mobile + 8 AI và ngày chạy | Nhóm | Đã chạy trong phiên chuẩn bị báo cáo |
| Android | Screenshot/build/permission mic | Nhóm | Chưa ghi nhận trong phiên này |
| iOS | Screenshot/build/permission mic | Nhóm | Chưa ghi nhận; cần macOS/Xcode |
| Training output | evaluation report/model version/dataset checksum | Nhóm | Có artifact, cần lưu bản nộp |
| Phân công | Bảng thành viên, nhiệm vụ và tỷ lệ thống nhất | Nhóm | Cần điền |
| Mục lục | Cập nhật sau dàn trang | Người tổng hợp | Cần cập nhật |
| Danh mục hình/bảng | Cập nhật số trang tự động | Người tổng hợp | Cần cập nhật |

Các mục “Chưa ghi nhận” không mặc định là chưa từng thực hiện; chúng chỉ có nghĩa là bản thảo chưa chứa biên bản đủ để chứng minh kết quả. Nhóm cần thay bằng bằng chứng của chính mình.

# PHỤ LỤC I. PHÂN TÍCH QUYẾT ĐỊNH THIẾT KẾ

## I.1. Vì sao tách ứng dụng di động, AI service và Firebase

LixiLearn chia trách nhiệm thành ba phần có ranh giới rõ. Ứng dụng React Native/Expo chịu trách nhiệm giao diện, điều hướng, quản lý state tại thiết bị và gửi request. AI service FastAPI chịu trách nhiệm nạp artifact, kiểm tra đầu vào và suy luận. Firebase Auth nhận diện tài khoản; Firestore lưu snapshot theo người dùng và dữ liệu leaderboard. Cách phân tách này giúp mỗi phần có thể được kiểm tra độc lập: giao diện có thể chạy với fallback khi API offline, API có thể kiểm tra bằng request JSON mà không cần mở ứng dụng, còn quy tắc Firestore có thể xem xét riêng.

Đổi lại, ranh giới dịch vụ làm xuất hiện các lỗi phân tán mà ứng dụng đơn khối không có: URL sai, CORS, timeout, API không sẵn sàng, model chưa được đóng gói, Firebase rules từ chối, hoặc snapshot local/cloud không đồng bộ. Vì vậy giao diện cần biểu diễn trạng thái rõ ràng, và báo cáo cần phân biệt “đã chạy unit test”, “đã thử tích hợp” và “đã kiểm tra trên thiết bị thật”. Khả năng tách module không tự động bảo đảm dịch vụ tin cậy; nó chỉ giúp khoanh vùng trách nhiệm và kiểm thử có cấu trúc.

Docker Compose được dùng để mô phỏng vận hành nhiều thành phần với cấu hình thống nhất. Development và production compose có mục đích khác nhau: development thuận tiện reload, trong khi cấu hình production tránh reload và giới hạn quyền container. Đây là cấu hình triển khai học thuật, chưa thay thế hạ tầng HTTPS, giám sát, backup hay quy trình phát hành được quản lý.

## I.2. Vì sao duy trì cả state cục bộ và cloud snapshot

State cục bộ giảm thời gian phản hồi của thao tác học và cho phép người dùng xem tiến độ đã tải ngay trên thiết bị. Cloud snapshot cho phép khôi phục tiến độ khi người dùng quay lại bằng cùng tài khoản. Hai nơi lưu tạo trải nghiệm phù hợp hơn so với việc chờ một round-trip mạng sau mỗi lần lật thẻ, nhưng đồng thời tạo bài toán đồng bộ: bản nào mới hơn, điều gì xảy ra khi đổi tài khoản, và làm thế nào tránh khởi tạo tài khoản mới bằng dữ liệu của tài khoản trước.

Trong phạm vi hiện tại, ứng dụng map dữ liệu cloud thành dạng domain và validate trước khi khôi phục; local progress cũ được migrate một lần theo luồng đã thiết kế. Các trạng thái sync có vai trò quan trọng: “đang đồng bộ”, “đã đồng bộ” và lỗi không nên bị gộp thành thành công giả. Khi người dùng đăng xuất, thao tác cần flush/cancel đúng listener và gắn dữ liệu vào UID hiện tại. Quy trình kiểm thử hai tài khoản trong Phụ lục D nhằm phát hiện rò trạng thái chéo do lỗi lifecycle, không chỉ xác nhận mỗi tài khoản có thể đăng nhập.

Hệ thống chưa cung cấp giao thức đồng bộ xung đột nhiều thiết bị ở mức merge từng event. Nếu cùng tài khoản học đồng thời trên hai thiết bị rồi cả hai ghi toàn bộ snapshot, bản cập nhật cuối có thể ghi đè thay đổi trước. Đối với quy mô đồ án, snapshot đơn giản dễ trình bày và phù hợp để chứng minh luồng lưu/khôi phục; để phát triển tiếp cần lưu event review riêng, dùng transaction hoặc chiến lược merge có version, và kiểm thử song song.

## I.3. Vì sao SM-2 và mô hình dự đoán không thay thế nhau

SM-2 có đầu vào dễ hiểu: quality của một lần nhớ và trạng thái lịch sử thẻ. Quy tắc xác định interval tiếp theo, do đó người học có thể quan sát lý do một thẻ chuyển sang nhóm cần ôn. Mô hình Random Forest dùng nhiều tín hiệu hành vi hơn để ước lượng xác suất thành công trong tương lai. Mục tiêu của model là giúp xếp ưu tiên hoặc gợi ý hành động, không phải ghi đè lịch ôn một cách khó giải thích.

Việc giữ hai cơ chế tách biệt có lợi cho thiết kế thí nghiệm. Nếu app điều chỉnh lịch SRS trực tiếp theo xác suất AI, cần định nghĩa rõ cách chuyển xác suất thành interval, xử lý model confidence và giới hạn an toàn để thẻ không bị dời quá xa. Phạm vi hiện tại chỉ để AI đề xuất `review_now`, `normal_schedule` hoặc `challenge_mode`; lịch SM-2 vẫn được cập nhật theo quality. Như vậy có thể so sánh trải nghiệm có/không có gợi ý mà ít làm thay đổi thuật toán nền.

Ranh giới này cũng giúp diễn giải lỗi: nếu card quá hạn tính sai thì kiểm tra SRS/date handling; nếu gợi ý không hợp lý thì kiểm tra feature, model, API version hoặc fallback. Cần tránh cách nói “AI cá nhân hóa chính xác lịch học” khi thực tế model được train trên synthetic dataset và chưa qua user study. Cách mô tả thận trọng hơn là “prototype dùng Random Forest để minh họa dự đoán và ưu tiên nội dung”.

## I.4. Lựa chọn REST API cho AI inference

Ứng dụng gửi một payload nhỏ cho mỗi lần review thay vì truyền toàn bộ lịch sử học. Lợi ích là request đơn giản, endpoint dễ gọi từ app và công cụ API docs, payload có thể validate bằng Pydantic, đồng thời mô hình có thể được thay phía server mà không đóng gói toàn bộ scikit-learn vào ứng dụng di động.

Chi phí của cách tiếp cận này là cần mạng và phải quản lý URL khác nhau giữa localhost, emulator, thiết bị cùng mạng LAN và server triển khai. `localhost` trên điện thoại không trỏ đến máy phát triển. CORS chỉ áp dụng cho trình duyệt web, không giải quyết DNS hoặc firewall. Khi gọi API thất bại, app sử dụng fallback có đánh dấu nguồn để giao diện tiếp tục hoạt động mà không giả vờ rằng model server đã trả kết quả.

Endpoint hiện không cần nhận dạng người dùng để tính dự đoán và không ghi request vào storage. Trường `user_id` trong payload là metadata để liên hệ luồng học, không phải cơ chế xác thực. Một phiên bản production cần Firebase ID token hoặc cơ chế tương đương, giới hạn tốc độ, HTTPS, quan sát lỗi và chính sách retention rõ ràng. Những nội dung này là hướng mở rộng, không nên mô tả như chức năng đã hoàn thành.

## I.5. Thiết kế kho từ vựng theo hai cách khám phá

Một giao diện chỉ đưa ra từng card theo thứ tự có thể phù hợp với phiên ôn, nhưng hạn chế người dùng khi muốn xem nhanh phạm vi nội dung, tự chọn từ mới hoặc tìm theo chủ đề. Kho từ vựng vì vậy có hai mục tiêu bổ sung: khám phá nội dung bằng danh sách/search/filter và học tập trung bằng flashcard. Cả hai cùng dùng nguồn card thống nhất để tránh một mục từ tồn tại trong catalog nhưng không đi qua thuật toán SRS.

Topic filter phân nhóm theo mục đích học; các bộ lọc trạng thái cho phép tách thẻ mới, cần ôn hoặc đã học. Search theo từ, nghĩa và ví dụ giảm số bước điều hướng đến card cụ thể. Trên màn hình hẹp, các chip/cuộn ngang cần cho biết trạng thái lựa chọn rõ và giữ vùng chạm thuận tiện. Nên kiểm thử empty state và kết quả tìm kiếm thay vì chỉ chụp màn hình khi danh sách đầy đủ.

Điều kiện “mới” dựa trên trạng thái repetition hiện có; vì thế một thẻ sai sau khi đã học có thể không còn được coi là mới, dù interval được reset. Nhãn giao diện cần giải thích theo định nghĩa dữ liệu thay vì ngụ ý “chưa từng gặp”. Tương tự, “đã học” là trạng thái do quy tắc ứng dụng xác định, không phải chứng nhận người học đã thành thạo từ đó.

## I.6. Phạm vi đánh giá phát âm

Tính năng luyện nói kết hợp phát âm mẫu, nhận dạng giọng nói và so khớp transcript với target. Levenshtein distance giúp tính một tỷ lệ tương đồng dễ triển khai, nhưng có thể bỏ qua khác biệt ngữ âm quan trọng: hai chuỗi giống chữ không đồng nghĩa hai âm thanh phát âm giống nhau; transcript còn phụ thuộc accent, môi trường ồn, locale và chất lượng engine.

Do đó hệ thống chỉ dùng transcript matching như một phản hồi tạo động lực, không xem là công cụ chẩn đoán phát âm. Ngưỡng tương đồng thưởng XP giúp người học hiểu điều kiện hoàn thành, nhưng không nên dùng để phân loại năng lực hay chấm điểm học thuật. Để phát triển đánh giá âm vị cần dữ liệu âm thanh có quyền sử dụng, metric chuyên ngành, đối chiếu giám khảo và quy trình bảo vệ dữ liệu giọng nói. Các yêu cầu này vượt khỏi phạm vi demo hiện tại.

## I.7. Độ tin cậy và công bằng của leaderboard

Leaderboard realtime cho thấy dữ liệu nhiều tài khoản có thể được tổng hợp và sắp thứ hạng; các chế độ tuần và toàn khóa tạo hai góc nhìn khác nhau. Weekly XP được tính từ các event trong tuần, còn total XP biểu diễn tiến trình tích lũy. Dùng `weekKey` giúp query giới hạn tập document liên quan đến tuần hiện tại và tránh coi điểm cũ là điểm tuần.

Điểm được ghi từ client là lựa chọn phù hợp để minh họa vòng đời dữ liệu, nhưng người dùng có thể sửa request nếu có quyền điều khiển ứng dụng/client. Vì vậy bảng hiện chưa phải hệ thống chống gian lận; Rules kiểm soát người dùng nào được ghi document của chính mình không đảm bảo amount XP hợp lệ. Một thiết kế chắc chắn hơn cần đưa điểm thưởng sang trusted backend hoặc Cloud Functions, xác minh sự kiện review và áp dụng giới hạn/idempotency.

Xếp hạng còn có vấn đề công bằng: người dùng bắt đầu sớm có lợi thế ở total XP; người hoạt động nhiều giờ có thể vượt người học đều mỗi ngày; tie-break theo tên không phản ánh thành tích học. Vì vậy leaderboard nên được giới thiệu như cơ chế tạo động lực thử nghiệm. Có thể nghiên cứu thêm nhóm theo cohort, giới hạn điểm/ngày, bảng theo streak, lựa chọn ẩn tên và thiết kế không công khai cho người dùng không đồng ý tham gia.

## I.8. Quyết định định dạng báo cáo và giới hạn minh chứng

Bản nội dung Markdown tách cấu trúc và nội dung khỏi Word; sơ đồ SVG dễ chỉnh sửa, ảnh PNG có thể thay sau mỗi lần cập nhật giao diện. Bản HTML được render theo giấy A4, Times New Roman 13 pt, line-height 1.5 và lề xác định để rà soát bố cục, đồng thời xuất PDF phục vụ đo số trang. Số trang phụ thuộc font có sẵn, quy tắc phân trang, kích thước hình và engine in; vì vậy con số PDF là số đo của bản xem trước cụ thể, không bảo đảm Word của khoa sẽ có cùng phân trang.

Nội dung có các placeholder cho thông tin nhóm, chữ ký, biên bản native và phân công vì chưa có minh chứng xác thực. Người tổng hợp cần thay chúng bằng dữ liệu chính thức, kiểm tra lại mục lục và danh mục hình/bảng sau khi dàn trang. Không nên tăng số trang bằng cách lặp lại đoạn văn hoặc nới giãn dòng ngoài quy định; phần mở rộng nên bổ sung thiết kế, quy trình kiểm thử và phân tích giới hạn có thể đối chiếu với mã nguồn.

# BẢNG PHÂN CÔNG CÔNG VIỆC

| Thành viên | Nội dung phụ trách | Tỷ lệ đóng góp |
|---|---|---:|
| [Thành viên 1 – MSSV] | [Điền công việc thực tế] | [%] |
| [Thành viên 2 – MSSV] | [Điền công việc thực tế] | [%] |
| [Thành viên 3 – MSSV] | [Điền công việc thực tế] | [%] |

> Nhóm cần điền theo phân công thực tế và thống nhất tổng tỷ lệ đóng góp trước khi nộp.

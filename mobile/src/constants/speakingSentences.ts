export type SpeakingTopic = 'it' | 'communication' | 'academic' | 'workplace';

export interface SpeakingSentence {
  id: string;
  topic: SpeakingTopic;
  text: string;
  meaningVi: string;
}

export const SPEAKING_SENTENCES: SpeakingSentence[] = [
  {
    id: 'it-team',
    topic: 'it',
    text: 'I work with a small development team.',
    meaningVi: 'Tôi làm việc với một nhóm phát triển nhỏ.',
  },
  {
    id: 'it-data',
    topic: 'it',
    text: 'Our app stores data securely.',
    meaningVi: 'Ứng dụng của chúng tôi lưu trữ dữ liệu an toàn.',
  },
  {
    id: 'it-server',
    topic: 'it',
    text: 'The server processes each request quickly.',
    meaningVi: 'Máy chủ xử lý từng yêu cầu nhanh chóng.',
  },
  {
    id: 'it-network',
    topic: 'it',
    text: 'Please check the network connection.',
    meaningVi: 'Vui lòng kiểm tra kết nối mạng.',
  },
  {
    id: 'it-platforms',
    topic: 'it',
    text: 'This feature is available on Android and iOS.',
    meaningVi: 'Tính năng này có trên Android và iOS.',
  },
  {
    id: 'it-database',
    topic: 'it',
    text: 'The database contains user progress.',
    meaningVi: 'Cơ sở dữ liệu lưu tiến độ của người dùng.',
  },
  {
    id: 'it-bug',
    topic: 'it',
    text: 'We fixed a bug in the latest release.',
    meaningVi: 'Chúng tôi đã sửa một lỗi trong bản phát hành mới nhất.',
  },
  {
    id: 'it-api',
    topic: 'it',
    text: 'The API returns a clear error message.',
    meaningVi: 'API trả về thông báo lỗi rõ ràng.',
  },
  {
    id: 'it-backups',
    topic: 'it',
    text: 'Regular backups protect important files.',
    meaningVi: 'Sao lưu thường xuyên giúp bảo vệ các tệp quan trọng.',
  },
  {
    id: 'it-machine-learning',
    topic: 'it',
    text: 'Machine learning can personalize each lesson.',
    meaningVi: 'Học máy có thể cá nhân hóa từng bài học.',
  },
  {
    id: 'daily-practice',
    topic: 'communication',
    text: 'I practice English every day.',
    meaningVi: 'Tôi luyện tiếng Anh mỗi ngày.',
  },
  {
    id: 'speak-slowly',
    topic: 'communication',
    text: 'Could you speak a little more slowly?',
    meaningVi: 'Bạn có thể nói chậm hơn một chút không?',
  },
  {
    id: 'comm-coffee',
    topic: 'communication',
    text: 'I would like a cup of coffee, please.',
    meaningVi: 'Làm ơn cho tôi một tách cà phê.',
  },
  {
    id: 'comm-weekends',
    topic: 'communication',
    text: 'What do you like to do on weekends?',
    meaningVi: 'Bạn thích làm gì vào cuối tuần?',
  },
  {
    id: 'comm-meeting',
    topic: 'communication',
    text: 'It was nice meeting you today.',
    meaningVi: 'Hôm nay được gặp bạn thật vui.',
  },
  {
    id: 'comm-window',
    topic: 'communication',
    text: 'Would you mind opening the window?',
    meaningVi: 'Bạn có phiền mở cửa sổ giúp tôi không?',
  },
  {
    id: 'comm-english',
    topic: 'communication',
    text: 'I am learning English a little every day.',
    meaningVi: 'Tôi học tiếng Anh một chút mỗi ngày.',
  },
  {
    id: 'comm-directions',
    topic: 'communication',
    text: 'Could you tell me how to get there?',
    meaningVi: 'Bạn có thể chỉ tôi cách đến đó không?',
  },
  {
    id: 'comm-thanks',
    topic: 'communication',
    text: 'Thank you for your help.',
    meaningVi: 'Cảm ơn bạn đã giúp đỡ.',
  },
  {
    id: 'comm-walk',
    topic: 'communication',
    text: 'I usually take a short walk after dinner.',
    meaningVi: 'Tôi thường đi dạo một lát sau bữa tối.',
  },
  {
    id: 'academic-opportunities',
    topic: 'academic',
    text: 'Learning English opens up many opportunities.',
    meaningVi: 'Học tiếng Anh mở ra nhiều cơ hội.',
  },
  {
    id: 'academic-hypothesis',
    topic: 'academic',
    text: 'The results support our main hypothesis.',
    meaningVi: 'Kết quả ủng hộ giả thuyết chính của chúng tôi.',
  },
  {
    id: 'academic-practice',
    topic: 'academic',
    text: 'Students learn better with regular practice.',
    meaningVi: 'Học sinh học tốt hơn khi luyện tập thường xuyên.',
  },
  {
    id: 'academic-methods',
    topic: 'academic',
    text: 'This study compares two different methods.',
    meaningVi: 'Nghiên cứu này so sánh hai phương pháp khác nhau.',
  },
  {
    id: 'academic-feedback',
    topic: 'academic',
    text: 'We collected feedback from all participants.',
    meaningVi: 'Chúng tôi đã thu thập phản hồi từ tất cả người tham gia.',
  },
  {
    id: 'academic-evidence',
    topic: 'academic',
    text: 'The evidence is consistent with previous research.',
    meaningVi: 'Bằng chứng phù hợp với các nghiên cứu trước đây.',
  },
  {
    id: 'academic-explain',
    topic: 'academic',
    text: 'Please explain your answer in more detail.',
    meaningVi: 'Vui lòng giải thích câu trả lời chi tiết hơn.',
  },
  {
    id: 'academic-sample',
    topic: 'academic',
    text: 'The sample size may affect the results.',
    meaningVi: 'Quy mô mẫu có thể ảnh hưởng đến kết quả.',
  },
  {
    id: 'academic-analysis',
    topic: 'academic',
    text: 'Our analysis focuses on learner progress.',
    meaningVi: 'Phân tích của chúng tôi tập trung vào tiến độ học tập.',
  },
  {
    id: 'academic-research',
    topic: 'academic',
    text: 'Further research is needed to confirm this finding.',
    meaningVi: 'Cần nghiên cứu thêm để xác nhận phát hiện này.',
  },
  {
    id: 'workplace-report',
    topic: 'workplace',
    text: 'I will send you the updated report.',
    meaningVi: 'Tôi sẽ gửi bạn bản báo cáo đã cập nhật.',
  },
  {
    id: 'workplace-meeting',
    topic: 'workplace',
    text: 'Could we schedule a meeting for tomorrow?',
    meaningVi: 'Chúng ta có thể lên lịch họp vào ngày mai không?',
  },
  {
    id: 'workplace-help',
    topic: 'workplace',
    text: 'Please let me know if you need help.',
    meaningVi: 'Hãy cho tôi biết nếu bạn cần giúp đỡ.',
  },
  {
    id: 'workplace-draft',
    topic: 'workplace',
    text: 'I have finished the first draft.',
    meaningVi: 'Tôi đã hoàn thành bản nháp đầu tiên.',
  },
  {
    id: 'workplace-timeline',
    topic: 'workplace',
    text: 'Let us review the project timeline together.',
    meaningVi: 'Chúng ta cùng xem lại tiến độ dự án nhé.',
  },
  {
    id: 'workplace-proposal',
    topic: 'workplace',
    text: 'The team will discuss the proposal this afternoon.',
    meaningVi: 'Nhóm sẽ thảo luận đề xuất vào chiều nay.',
  },
  {
    id: 'workplace-response',
    topic: 'workplace',
    text: 'I appreciate your quick response.',
    meaningVi: 'Tôi rất cảm kích vì bạn phản hồi nhanh.',
  },
  {
    id: 'workplace-priorities',
    topic: 'workplace',
    text: 'We need to prioritize the most urgent tasks.',
    meaningVi: 'Chúng ta cần ưu tiên những nhiệm vụ cấp bách nhất.',
  },
  {
    id: 'workplace-follow-up',
    topic: 'workplace',
    text: 'I will follow up after the client meeting.',
    meaningVi: 'Tôi sẽ cập nhật lại sau cuộc họp với khách hàng.',
  },
  {
    id: 'workplace-version',
    topic: 'workplace',
    text: 'Could you share the latest version with me?',
    meaningVi: 'Bạn có thể chia sẻ phiên bản mới nhất với tôi không?',
  },
];

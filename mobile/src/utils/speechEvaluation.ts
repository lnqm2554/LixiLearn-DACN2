/**
 * Thuật toán tính khoảng cách Levenshtein để đo độ tương đồng giữa hai chuỗi từ
 */
export function calculateLevenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  const s1 = a.trim().toLowerCase();
  const s2 = b.trim().toLowerCase();

  for (let i = 0; i <= s1.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= s2.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      if (s1.charAt(i - 1) === s2.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // Thay thế
          matrix[i][j - 1] + 1,     // Chèn
          matrix[i - 1][j] + 1      // Xóa
        );
      }
    }
  }

  return matrix[s1.length][s2.length];
}

function normalizeTranscript(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,!?;:"()[\]{}]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

function calculateWordDistance(a: string[], b: string[]): number {
  const matrix: number[][] = Array.from(
    { length: a.length + 1 },
    () => new Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i += 1) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      matrix[i][j] =
        a[i - 1] === b[j - 1]
          ? matrix[i - 1][j - 1]
          : Math.min(
              matrix[i - 1][j - 1] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j] + 1
            );
    }
  }

  return matrix[a.length][b.length];
}

export interface TranscriptMatchResult {
  similarityScore: number; // 0 -> 100
  accuracyGrade: 'excellent' | 'good' | 'needs_practice';
  feedbackText: string;
}

/**
 * Đánh giá độ giống của transcript với từ hoặc câu mục tiêu; không chấm âm vị.
 */
export function evaluateTranscriptMatch(
  spokenText: string,
  targetText: string
): TranscriptMatchResult {
  const cleanSpoken = normalizeTranscript(spokenText);
  const cleanTarget = normalizeTranscript(targetText);

  if (!cleanSpoken) {
    return {
      similarityScore: 0,
      accuracyGrade: 'needs_practice',
      feedbackText: 'Chưa nhận diện được giọng nói, bạn hãy thử lại nhé!',
    };
  }

  if (cleanSpoken === cleanTarget) {
    return {
      similarityScore: 100,
      accuracyGrade: 'excellent',
      feedbackText: 'Transcript khớp hoàn toàn với nội dung mục tiêu.',
    };
  }

  const spokenWords = cleanSpoken.split(' ');
  const targetWords = cleanTarget.split(' ');
  const isSentence = targetWords.length > 1;
  const distance = isSentence
    ? calculateWordDistance(spokenWords, targetWords)
    : calculateLevenshteinDistance(cleanSpoken, cleanTarget);
  const maxLength = isSentence
    ? Math.max(spokenWords.length, targetWords.length)
    : Math.max(cleanSpoken.length, cleanTarget.length);
  const similarity = Math.max(0, Math.round(((maxLength - distance) / maxLength) * 100));

  let grade: 'excellent' | 'good' | 'needs_practice' = 'needs_practice';
  let feedback = 'Transcript còn khác nội dung mục tiêu, hãy thử nói lại rõ hơn nhé.';

  if (similarity >= 85) {
    grade = 'excellent';
    feedback = 'Transcript gần trùng khớp với nội dung mục tiêu.';
  } else if (similarity >= 65) {
    grade = 'good';
    feedback = 'Transcript khá gần với nội dung mục tiêu.';
  }

  return {
    similarityScore: similarity,
    accuracyGrade: grade,
    feedbackText: feedback,
  };
}

export function getSpeechRecognitionErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Cần cấp quyền micro và cho phép dịch vụ nhận dạng giọng nói.';
    case 'network':
      return 'Không thể kết nối dịch vụ nhận dạng giọng nói. Kiểm tra Internet hoặc thử trình duyệt Chrome/Edge; trên điện thoại nên dùng development build Android/iOS.';
    case 'no-speech':
      return 'Không nghe thấy giọng nói. Hãy nói rõ hơn, gần micro và thử lại.';
    case 'audio-capture':
      return 'Không tìm thấy micro hoặc micro đang được ứng dụng khác sử dụng.';
    case 'aborted':
      return 'Phiên nhận dạng đã bị hủy. Hãy thử lại.';
    case 'language-not-supported':
      return 'Ngôn ngữ en-US không khả dụng trên dịch vụ nhận dạng hiện tại.';
    default:
      return `Nhận dạng giọng nói gặp lỗi (${errorCode}). Hãy thử lại.`;
  }
}

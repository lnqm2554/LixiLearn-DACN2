export interface SpeakingSentence {
  id: string;
  text: string;
  meaningVi: string;
}

export const SPEAKING_SENTENCES: SpeakingSentence[] = [
  {
    id: 'daily-practice',
    text: 'I practice English every day.',
    meaningVi: 'Tôi luyện tiếng Anh mỗi ngày.',
  },
  {
    id: 'speak-slowly',
    text: 'Could you speak a little more slowly?',
    meaningVi: 'Bạn có thể nói chậm hơn một chút không?',
  },
  {
    id: 'learning-opportunities',
    text: 'Learning English opens up many opportunities.',
    meaningVi: 'Học tiếng Anh mở ra nhiều cơ hội.',
  },
];

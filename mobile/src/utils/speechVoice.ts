import type { Voice } from 'expo-speech';

export const ENGLISH_VOICE_UNAVAILABLE_MESSAGE =
  'Thiết bị chưa có giọng đọc tiếng Anh. Hãy cài dữ liệu giọng English trong cài đặt Text-to-speech rồi thử lại.';

export function findEnglishVoice(voices: Voice[]): Voice | undefined {
  const normalizeLanguage = (language: string) => language.replace(/_/g, '-').toLowerCase();
  const usEnglishVoice = voices.find(
    (voice) => normalizeLanguage(voice.language) === 'en-us'
  );
  return (
    usEnglishVoice ??
    voices.find((voice) => {
      const language = normalizeLanguage(voice.language);
      return language === 'en' || language.startsWith('en-');
    })
  );
}

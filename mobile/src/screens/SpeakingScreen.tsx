import React, { useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import { File } from 'expo-file-system';
import { useUserStore } from '../store/useUserStore';
import { TOPICS } from '../constants/mockCards';
import {
  evaluateTranscriptMatch,
  TranscriptMatchResult,
} from '../utils/speechEvaluation';
import { transcribeAudioFile } from '../services/aiService';
import { SPEAKING_SENTENCES } from '../constants/speakingSentences';
import {
  ENGLISH_VOICE_UNAVAILABLE_MESSAGE,
  findEnglishVoice,
} from '../utils/speechVoice';
import { Volume2, Mic, MicOff, RefreshCw, Sparkles, Award } from 'lucide-react-native';
import { theme } from '../constants/theme';

type PracticeMode = 'word' | 'sentence';

export default function SpeakingScreen() {
  const { cards, addXP } = useUserStore();
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('word');
  const [selectedCardIndex, setSelectedCardIndex] = useState(0);
  const [selectedSentenceTopic, setSelectedSentenceTopic] = useState('communication');
  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState(0);
  const [isStartingRecording, setIsStartingRecording] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [evaluation, setEvaluation] = useState<TranscriptMatchResult | null>(null);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const hasReceivedReward = useRef(false);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const currentCard = cards[selectedCardIndex] || cards[0];
  const sentenceTopics = TOPICS.filter((topic) => topic.id !== 'all');
  const topicSentences = SPEAKING_SENTENCES.filter(
    (sentence) => sentence.topic === selectedSentenceTopic
  );
  const currentSentence = topicSentences[selectedSentenceIndex] ?? topicSentences[0];
  const currentSentenceTopic = sentenceTopics.find(
    (topic) => topic.id === selectedSentenceTopic
  );
  const targetText = practiceMode === 'word' ? currentCard.word : currentSentence.text;
  const targetMeaning =
    practiceMode === 'word' ? currentCard.meaningVi : currentSentence.meaningVi;

  const handlePlayNativeAudio = async () => {
    try {
      await Speech.stop();
      const englishVoice = findEnglishVoice(await Speech.getAvailableVoicesAsync());
      if (!englishVoice) {
        setRecognitionError(ENGLISH_VOICE_UNAVAILABLE_MESSAGE);
        return;
      }

      setRecognitionError(null);
      Speech.speak(targetText, {
        language: englishVoice.language,
        voice: englishVoice.identifier,
        pitch: 1.0,
        rate: 0.85,
      });
    } catch (error) {
      console.error('[Speech] Unable to load an English voice:', error);
      setRecognitionError('Không thể tải giọng đọc tiếng Anh trên thiết bị.');
    }
  };

  const resetPracticeResult = () => {
    setTranscribedText('');
    setEvaluation(null);
    setRecognitionError(null);
    hasReceivedReward.current = false;
  };

  const finishRecording = async () => {
    setIsRecording(false);
    setIsTranscribing(true);
    let recordingUri: string | null = null;
    try {
      try {
        await recorder.stop();
      } finally {
        recordingUri = recorder.uri;
        await setAudioModeAsync({ allowsRecording: false });
      }
      if (!recordingUri) {
        throw new Error('Không lưu được bản ghi. Hãy thử ghi âm lại.');
      }

      const spoken = (await transcribeAudioFile(recordingUri, practiceMode, targetText)).trim();
      if (!spoken) {
        setRecognitionError('Không nhận diện được lời nói. Hãy thử lại ở nơi yên tĩnh hơn.');
        return;
      }

      setTranscribedText(spoken);
      const result = evaluateTranscriptMatch(spoken, targetText);
      setEvaluation(result);
      setRecognitionError(null);
      if (result.similarityScore >= 70 && !hasReceivedReward.current) {
        addXP(20);
        hasReceivedReward.current = true;
      }
    } catch (error) {
      console.error('[Speech Recognition] Unable to transcribe recording:', error);
      setRecognitionError(
        error instanceof Error
          ? error.message
          : 'Không thể nhận dạng bản ghi. Hãy thử lại.'
      );
    } finally {
      if (Platform.OS !== 'web' && recordingUri) {
        try {
          new File(recordingUri).delete();
        } catch (error) {
          console.warn('[Speech Recognition] Unable to delete cached recording:', error);
        }
      }
      setIsTranscribing(false);
    }
  };

  const handleSelectMode = (mode: PracticeMode) => {
    if (isStartingRecording || isRecording || isTranscribing || mode === practiceMode) return;
    setPracticeMode(mode);
    resetPracticeResult();
  };

  const handleSelectSentence = (index: number) => {
    if (
      isStartingRecording ||
      isRecording ||
      isTranscribing ||
      index === selectedSentenceIndex
    ) return;
    setSelectedSentenceIndex(index);
    resetPracticeResult();
  };

  const handleSelectSentenceTopic = (topic: string) => {
    if (
      isStartingRecording ||
      isRecording ||
      isTranscribing ||
      topic === selectedSentenceTopic
    ) return;
    setSelectedSentenceTopic(topic);
    setSelectedSentenceIndex(0);
    resetPracticeResult();
  };

  const handleToggleRecord = async () => {
    if (isRecording) {
      await finishRecording();
      return;
    }
    if (isStartingRecording || isTranscribing) return;

    setRecognitionError(null);
    resetPracticeResult();
    setIsStartingRecording(true);

    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setRecognitionError('Bạn cần cấp quyền micro để tiếp tục luyện nói.');
        return;
      }

      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setIsRecording(true);
    } catch (error) {
      console.error('[Speech Recognition] Unable to start recording:', error);
      setRecognitionError(
        error instanceof Error ? error.message : 'Không thể bắt đầu ghi âm. Hãy thử lại.'
      );
      try {
        await setAudioModeAsync({ allowsRecording: false });
      } catch (audioModeError) {
        console.error('[Speech Recognition] Unable to restore audio mode:', audioModeError);
      }
      setIsRecording(false);
    } finally {
      setIsStartingRecording(false);
    }
  };

  const handleNextTarget = () => {
    if (isStartingRecording || isRecording || isTranscribing) return;
    resetPracticeResult();
    if (practiceMode === 'word') {
      setSelectedCardIndex((prev) => (prev + 1) % cards.length);
      return;
    }
    setSelectedSentenceIndex((prev) => (prev + 1) % topicSentences.length);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.modeSwitcher}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: practiceMode === 'word' }}
          disabled={isStartingRecording || isRecording || isTranscribing}
          style={[styles.modeButton, practiceMode === 'word' && styles.modeButtonActive]}
          onPress={() => handleSelectMode('word')}
        >
          <Text style={[styles.modeButtonText, practiceMode === 'word' && styles.modeButtonTextActive]}>
            Luyện từ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: practiceMode === 'sentence' }}
          disabled={isStartingRecording || isRecording || isTranscribing}
          style={[styles.modeButton, practiceMode === 'sentence' && styles.modeButtonActive]}
          onPress={() => handleSelectMode('sentence')}
        >
          <Text style={[styles.modeButtonText, practiceMode === 'sentence' && styles.modeButtonTextActive]}>
            Luyện câu
          </Text>
        </TouchableOpacity>
      </View>

      {practiceMode === 'sentence' && (
        <View style={styles.sentencePicker}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sentenceTopicList}
          >
            {sentenceTopics.map((topic) => (
              <TouchableOpacity
                key={topic.id}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedSentenceTopic === topic.id }}
                disabled={isStartingRecording || isRecording || isTranscribing}
                style={[
                  styles.sentenceTopicChoice,
                  selectedSentenceTopic === topic.id && styles.sentenceTopicChoiceActive,
                ]}
                onPress={() => handleSelectSentenceTopic(topic.id)}
              >
                <Text
                  style={[
                    styles.sentenceTopicText,
                    selectedSentenceTopic === topic.id && styles.sentenceTopicTextActive,
                  ]}
                >
                  {topic.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={styles.sentenceChoices}>
            {topicSentences.map((sentence, index) => (
              <TouchableOpacity
                key={sentence.id}
                accessibilityRole="button"
                accessibilityLabel={`Chọn câu ${index + 1}`}
                accessibilityState={{ selected: selectedSentenceIndex === index }}
                disabled={isStartingRecording || isRecording || isTranscribing}
                style={[
                  styles.sentenceChoice,
                  selectedSentenceIndex === index && styles.sentenceChoiceActive,
                ]}
                onPress={() => handleSelectSentence(index)}
              >
                <Text
                  style={[
                    styles.sentenceChoiceText,
                    selectedSentenceIndex === index && styles.sentenceChoiceTextActive,
                  ]}
                >
                  Câu {index + 1}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={styles.heroCard}>
        <Text style={styles.topicBadge}>
          {practiceMode === 'word'
            ? currentCard.topic.toUpperCase()
            : `${currentSentenceTopic?.name.toUpperCase()} · CÂU ${selectedSentenceIndex + 1} / ${topicSentences.length}`}
        </Text>
        <Text style={[styles.targetWord, practiceMode === 'sentence' && styles.targetSentence]}>
          {targetText}
        </Text>
        {practiceMode === 'word' && <Text style={styles.phoneticText}>{currentCard.phonetic}</Text>}
        <Text style={styles.meaningText}>{targetMeaning}</Text>

        <TouchableOpacity
          style={styles.listenBtn}
          onPress={handlePlayNativeAudio}
          activeOpacity={0.85}
        >
          <Volume2 size={20} color="#FFFDF9" />
          <Text style={styles.listenBtnText}>Nghe mẫu tiếng Anh</Text>
        </TouchableOpacity>
      </View>

      {/* Recording & Evaluation Area */}
      <View style={styles.practiceContainer}>
        <Text style={styles.instructionTitle}>Bây giờ đến lượt bạn!</Text>
        <Text style={styles.instructionSub}>
          {practiceMode === 'word'
            ? 'Nói từ tiếng Anh sau khi cấp quyền micro. Bản ghi sẽ được gửi đến AI service để nhận transcript.'
            : 'Đọc cả câu bằng tiếng Anh. AI service sẽ nhận transcript để ứng dụng so khớp.'}
        </Text>

        {/* Big Animated Mic Button */}
        <View style={styles.micWrapper}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isRecording ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
            disabled={isStartingRecording || isTranscribing}
            style={[
              styles.micBtn,
              isRecording && styles.micBtnRecording,
              (isStartingRecording || isTranscribing) && styles.micBtnDisabled,
            ]}
            onPress={handleToggleRecord}
            activeOpacity={0.8}
          >
            {isRecording ? (
              <MicOff size={36} color="#FFFDF9" />
            ) : (
              <Mic size={36} color="#FFFDF9" />
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.recordStatusText}>
          {isStartingRecording
            ? 'Đang chuẩn bị micro...'
            : isRecording
            ? '🎙️ Đang ghi âm... chạm lại để nhận dạng'
            : isTranscribing
              ? 'Đang gửi bản ghi đến AI service để nhận dạng...'
              : 'Chạm vào micro để bắt đầu nói'}
        </Text>
        {recognitionError && (
          <Text style={styles.errorText}>{recognitionError}</Text>
        )}
      </View>

      {/* Speech Evaluation Score Card */}
      {evaluation && (
        <View style={styles.resultCard}>
          <View style={styles.scoreRow}>
            <View>
              <Text style={styles.scoreLabel}>Độ khớp transcript</Text>
              <Text style={styles.userSpokeText}>
                Bạn đã nói: <Text style={styles.userSpokeHighlight}>"{transcribedText}"</Text>
              </Text>
            </View>
            <View
              style={[
                styles.scoreBadge,
                evaluation.similarityScore >= 80
                  ? styles.scoreExcellent
                  : evaluation.similarityScore >= 60
                  ? styles.scoreGood
                  : styles.scorePractice,
              ]}
            >
              <Text style={styles.scoreBadgeNumber}>{evaluation.similarityScore}%</Text>
            </View>
          </View>

          <View style={styles.feedbackBox}>
            <Sparkles size={16} color={theme.colors.primary} />
            <Text style={styles.feedbackText}>
              {evaluation.feedbackText} Kết quả này so sánh văn bản, chưa phân tích âm vị.
            </Text>
          </View>

          {evaluation.similarityScore >= 70 && (
            <View style={styles.rewardBox}>
              <Award size={16} color="#15803D" />
              <Text style={styles.rewardText}>Transcript khớp tốt! Nhận thêm +20 XP</Text>
            </View>
          )}

          <TouchableOpacity style={styles.nextWordBtn} onPress={handleNextTarget} activeOpacity={0.85}>
            <Text style={styles.nextWordBtnText}>
              {practiceMode === 'word' ? 'Luyện từ tiếp theo' : 'Luyện câu tiếp theo'}
            </Text>
            <RefreshCw size={16} color="#FFFDF9" />
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: 22,
    paddingBottom: 40,
    alignItems: 'center',
  },
  modeSwitcher: {
    width: '100%',
    flexDirection: 'row',
    padding: 4,
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceHover,
  },
  modeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  modeButtonActive: {
    backgroundColor: theme.colors.surface,
  },
  modeButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  modeButtonTextActive: {
    color: theme.colors.primary,
  },
  sentencePicker: {
    width: '100%',
    marginBottom: 14,
  },
  sentenceTopicList: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 10,
  },
  sentenceTopicChoice: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  sentenceTopicChoiceActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  sentenceTopicText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  sentenceTopicTextActive: {
    color: theme.colors.primary,
  },
  sentenceChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sentenceChoice: {
    minWidth: 68,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  sentenceChoiceActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  sentenceChoiceText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  sentenceChoiceTextActive: {
    color: theme.colors.primary,
  },
  heroCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#2E2824',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 20,
  },
  topicBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  targetWord: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  targetSentence: {
    fontSize: 24,
    lineHeight: 32,
  },
  phoneticText: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  meaningText: {
    fontSize: 15,
    color: theme.colors.accent,
    fontWeight: '600',
    marginBottom: 18,
  },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  listenBtnText: {
    color: '#FFFDF9',
    fontSize: 13,
    fontWeight: '700',
  },
  practiceContainer: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 12,
  },
  instructionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  instructionSub: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  micWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  micBtn: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  micBtnRecording: {
    backgroundColor: '#DC2626',
    transform: [{ scale: 1.08 }],
  },
  micBtnDisabled: {
    opacity: 0.6,
  },
  recordStatusText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  errorText: {
    marginTop: 10,
    color: '#B91C1C',
    fontSize: 13,
    textAlign: 'center',
  },
  resultCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  scoreLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  userSpokeText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  userSpokeHighlight: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  scoreBadge: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  scoreExcellent: {
    backgroundColor: '#DCFCE7',
  },
  scoreGood: {
    backgroundColor: '#FEF3C7',
  },
  scorePractice: {
    backgroundColor: '#FEE2E2',
  },
  scoreBadgeNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.background,
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
  },
  feedbackText: {
    fontSize: 13,
    color: theme.colors.textPrimary,
    flex: 1,
  },
  rewardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
  },
  rewardText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  nextWordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 14,
  },
  nextWordBtnText: {
    color: '#FFFDF9',
    fontSize: 14,
    fontWeight: '700',
  },
});

import React, { useState, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Speech from 'expo-speech';
import { useUserStore } from '../store/useUserStore';
import { calculateSRS } from '../utils/srs';
import { getPersonalizedRecommendation, PredictionResponse } from '../services/aiService';
import { TOPICS } from '../constants/mockCards';
import {
  ENGLISH_VOICE_UNAVAILABLE_MESSAGE,
  findEnglishVoice,
} from '../utils/speechVoice';
import { getNextCardIndex } from '../utils/studyRecommendations';
import {
  getStudyStatus,
  type StudyFilter,
} from '../utils/studyFilters';
import {
  ArrowUpRight,
  AlertTriangle,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock3,
  Layers,
  RotateCw,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react-native';
import { theme } from '../constants/theme';

type StudyView = 'flashcards' | 'library';

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function StudyScreen() {
  const {
    user,
    cards,
    selectedTopic,
    setSelectedTopic,
    consecutiveCorrect,
    addXP,
    incrementStreak,
    updateCardReview,
    recordReviewStats,
    getRecentAccuracy,
  } = useUserStore();

  const [view, setView] = useState<StudyView>('flashcards');
  const [studyFilter, setStudyFilter] = useState<StudyFilter>('all');
  const [searchText, setSearchText] = useState('');
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [pendingReviewedCardId, setPendingReviewedCardId] = useState<string | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<PredictionResponse | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const cardStartTimeRef = useRef<number>(Date.now());
  const topicCards =
    selectedTopic === 'all' ? cards : cards.filter((card) => card.topic === selectedTopic);
  const studyCards = topicCards.filter(
    (card) =>
      (studyFilter === 'all' || getStudyStatus(card) === studyFilter) ||
      card.id === pendingReviewedCardId
  );
  const currentCard =
    studyCards.find((card) => card.id === activeCardId) ?? studyCards[0];
  const currentCardIndex = currentCard
    ? studyCards.findIndex((card) => card.id === currentCard.id)
    : 0;
  const allCardsNew = cards.filter((card) => card.repetition === 0).length;
  const allCardsDue = cards.filter((card) => getStudyStatus(card) === 'due').length;
  const topicNew = topicCards.filter((card) => card.repetition === 0).length;
  const topicDue = topicCards.filter((card) => getStudyStatus(card) === 'due').length;
  const topicLearned = topicCards.length - topicNew - topicDue;
  const librarySearch = normalizeSearchText(searchText);
  const libraryCards = topicCards.filter((card) => {
    if (!librarySearch) return true;
    return normalizeSearchText(
      `${card.word} ${card.phonetic} ${card.meaningVi} ${card.exampleEn}`
    ).includes(librarySearch);
  });

  useEffect(() => {
    cardStartTimeRef.current = Date.now();
    setIsFlipped(false);
    setAiSuggestion(null);
  }, [currentCard?.id, selectedTopic]);

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopic(topicId);
    setActiveCardId(null);
    setPendingReviewedCardId(null);
    setShowCompletion(false);
    setIsFlipped(false);
    setAiSuggestion(null);
  };

  const handleSelectStudyFilter = (filter: StudyFilter) => {
    setStudyFilter(filter);
    setActiveCardId(null);
    setPendingReviewedCardId(null);
    setShowCompletion(false);
    setIsFlipped(false);
    setAiSuggestion(null);
  };

  const handleSelectCard = (cardId: string) => {
    setStudyFilter('all');
    setPendingReviewedCardId(null);
    setActiveCardId(cardId);
    setShowCompletion(false);
    setIsFlipped(false);
    setAiSuggestion(null);
    setView('flashcards');
  };

  const handleSpeakWord = async () => {
    try {
      await Speech.stop();
      const englishVoice = findEnglishVoice(await Speech.getAvailableVoicesAsync());
      if (!englishVoice) {
        setSpeechError(ENGLISH_VOICE_UNAVAILABLE_MESSAGE);
        return;
      }

      setSpeechError(null);
      Speech.speak(currentCard.word, {
        language: englishVoice.language,
        voice: englishVoice.identifier,
        rate: 0.88,
      });
    } catch (error) {
      console.error('[Speech] Unable to load an English voice:', error);
      setSpeechError('Không thể tải giọng đọc tiếng Anh trên thiết bị.');
    }
  };

  const handleSkipCard = () => {
    const nextCardIndex = getNextCardIndex(studyCards, currentCardIndex);
    setAiSuggestion(null);
    setIsFlipped(false);
    if (nextCardIndex === null) {
      setView('library');
      return;
    }
    setActiveCardId(studyCards[nextCardIndex].id);
  };

  const handleFlipCard = () => {
    setIsFlipped(!isFlipped);
  };

  const handleReview = async (quality: number) => {
    if (!currentCard) return;

    const responseDuration = Date.now() - cardStartTimeRef.current;
    setPendingReviewedCardId(currentCard.id);
    recordReviewStats(quality, responseDuration);

    const result = calculateSRS(
      quality,
      currentCard.repetition,
      currentCard.interval,
      currentCard.easeFactor
    );
    updateCardReview(currentCard.id, result);

    const earnedXP = quality >= 3 ? 15 : 5;
    addXP(earnedXP);

    setIsAiLoading(true);
    const difficultyLevelNumber =
      currentCard.difficulty === 'easy' ? 1 : currentCard.difficulty === 'medium' ? 2 : 3;

    try {
      const aiResponse = await getPersonalizedRecommendation({
        user_id: user.id,
        card_id: currentCard.id,
        difficulty_level: difficultyLevelNumber,
        recent_accuracy: getRecentAccuracy(),
        avg_response_time_ms: Math.min(responseDuration, 9000),
        consecutive_correct: quality >= 3 ? consecutiveCorrect + 1 : 0,
        streak: user.streak,
        review_count: currentCard.repetition + 1,
      });

      setAiSuggestion(aiResponse);
    } catch (err) {
      console.error('[Study] AI recommendation unavailable:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleNextCard = () => {
    const nextCardIndex = getNextCardIndex(
      studyCards,
      currentCardIndex,
      aiSuggestion?.recommended_action
    );
    setAiSuggestion(null);
    if (nextCardIndex !== null) {
      setPendingReviewedCardId(null);
      setActiveCardId(studyCards[nextCardIndex].id);
    } else {
      incrementStreak();
      setPendingReviewedCardId(null);
      setShowCompletion(true);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.heroCard}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>LIXILEARN STUDY SPACE</Text>
          <Text style={styles.heroTitle}>Học theo nhịp của bạn</Text>
          <Text style={styles.heroSubtitle}>
            Chọn từ mới, ôn từ đến hạn hoặc xem toàn bộ kho từ vựng.
          </Text>
        </View>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{cards.length}</Text>
            <Text style={styles.heroStatLabel}>tổng từ</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{allCardsNew}</Text>
            <Text style={styles.heroStatLabel}>từ mới</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{allCardsDue}</Text>
            <Text style={styles.heroStatLabel}>cần ôn</Text>
          </View>
        </View>
      </View>

      <View style={styles.viewSwitch}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: view === 'flashcards' }}
          onPress={() => setView('flashcards')}
          style={[styles.viewButton, view === 'flashcards' && styles.viewButtonActive]}
        >
          <Layers size={16} color={view === 'flashcards' ? theme.colors.primary : theme.colors.textSecondary} />
          <Text style={[styles.viewButtonText, view === 'flashcards' && styles.viewButtonTextActive]}>
            Luyện flashcard
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: view === 'library' }}
          onPress={() => setView('library')}
          style={[styles.viewButton, view === 'library' && styles.viewButtonActive]}
        >
          <BookOpen size={16} color={view === 'library' ? theme.colors.primary : theme.colors.textSecondary} />
          <Text style={[styles.viewButtonText, view === 'library' && styles.viewButtonTextActive]}>
            Duyệt từ vựng
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.topicFilterWrapper}>
        <Text style={styles.sectionLabel}>CHỦ ĐỀ</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topicScroll}
        >
          {TOPICS.map((topic) => {
            const isActive = selectedTopic === topic.id;
            const count =
              topic.id === 'all'
                ? cards.length
                : cards.filter((card) => card.topic === topic.id).length;
            return (
              <TouchableOpacity
                key={topic.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                style={[styles.topicPill, isActive && styles.topicPillActive]}
                onPress={() => handleSelectTopic(topic.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.topicPillEmoji}>{topic.emoji}</Text>
                <Text style={[styles.topicPillText, isActive && styles.topicPillTextActive]}>
                  {topic.id === 'all' ? 'Tất cả' : topic.name}
                </Text>
                <Text style={[styles.topicCount, isActive && styles.topicCountActive]}>
                  {count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {view === 'library' ? (
        <View style={styles.libraryPanel}>
          <View style={styles.libraryHeading}>
            <View>
              <Text style={styles.panelTitle}>Kho từ vựng</Text>
              <Text style={styles.panelSubtitle}>
                {libraryCards.length} từ{selectedTopic !== 'all' ? ' trong chủ đề này' : ' trong tất cả chủ đề'}
              </Text>
            </View>
            <View style={styles.libraryIcon}>
              <BookOpen size={19} color={theme.colors.primary} />
            </View>
          </View>

          <View style={styles.searchBox}>
            <Search size={17} color={theme.colors.textMuted} />
            <TextInput
              accessibilityLabel="Tìm trong kho từ vựng"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSearchText}
              placeholder="Tìm từ, phiên âm hoặc nghĩa..."
              placeholderTextColor={theme.colors.textMuted}
              style={styles.searchInput}
              value={searchText}
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Xóa tìm kiếm"
                onPress={() => setSearchText('')}
                style={styles.clearSearch}
              >
                <Text style={styles.clearSearchText}>×</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.librarySummary}>
            <SummaryChip
              label="Tất cả"
              count={topicCards.length}
              onPress={() => {
                handleSelectStudyFilter('all');
                setView('flashcards');
              }}
            />
            <SummaryChip
              label="Từ mới"
              count={topicNew}
              tone="new"
              onPress={() => {
                handleSelectStudyFilter('new');
                setView('flashcards');
              }}
            />
            <SummaryChip
              label="Cần ôn"
              count={topicDue}
              tone="due"
              onPress={() => {
                handleSelectStudyFilter('due');
                setView('flashcards');
              }}
            />
            <SummaryChip
              label="Đã học"
              count={topicLearned}
              tone="learned"
              onPress={() => {
                handleSelectStudyFilter('learned');
                setView('flashcards');
              }}
            />
          </View>
          <Text style={styles.libraryHint}>Chạm vào một từ trong danh sách để mở flashcard.</Text>

          {libraryCards.length === 0 ? (
            <View style={styles.noResults}>
              <Search size={22} color={theme.colors.textMuted} />
              <Text style={styles.noResultsText}>Không tìm thấy từ phù hợp.</Text>
            </View>
          ) : (
            <View style={styles.wordList}>
              {libraryCards.map((card) => {
                const status = getStudyStatus(card);
                const topicName =
                  TOPICS.find((topic) => topic.id === card.topic)?.name ?? card.topic;
                return (
                  <TouchableOpacity
                    key={card.id}
                    accessibilityRole="button"
                    onPress={() => handleSelectCard(card.id)}
                    style={styles.wordRow}
                    activeOpacity={0.75}
                  >
                    <View style={styles.wordRowMain}>
                      <View style={styles.wordTitleRow}>
                        <Text style={styles.wordName}>{card.word}</Text>
                        <Text style={styles.wordPhonetic}>{card.phonetic}</Text>
                      </View>
                      <Text style={styles.wordMeaning} numberOfLines={2}>
                        {card.meaningVi}
                      </Text>
                      <Text style={styles.wordTopic}>{topicName}</Text>
                    </View>
                    <View
                      style={[
                        styles.wordStatus,
                        status === 'new'
                          ? styles.statusNew
                          : status === 'due'
                            ? styles.statusDue
                            : styles.statusLearned,
                      ]}
                    >
                      <Text
                        style={[
                          styles.wordStatusText,
                          status === 'new'
                            ? styles.statusTextNew
                            : status === 'due'
                              ? styles.statusTextDue
                              : styles.statusTextLearned,
                        ]}
                      >
                        {status === 'new' ? 'Mới' : status === 'due' ? 'Ôn tập' : 'Đã học'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      ) : (
        <>
          <View style={styles.filterPanel}>
            <View style={styles.filterHeading}>
              <View>
                <Text style={styles.panelTitle}>Chọn nhịp học</Text>
                <Text style={styles.panelSubtitle}>Tự do đổi giữa từ mới và lịch ôn SM-2</Text>
              </View>
              <Clock3 size={19} color={theme.colors.primary} />
            </View>
            <View style={styles.studyFilters}>
              {([
                { id: 'all', label: 'Tất cả', count: topicCards.length },
                { id: 'new', label: 'Từ mới', count: topicNew },
                { id: 'due', label: 'Cần ôn', count: topicDue },
                { id: 'learned', label: 'Đã học', count: topicLearned },
              ] as const).map((filter) => {
                const active = studyFilter === filter.id;
                return (
                  <TouchableOpacity
                    key={filter.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => handleSelectStudyFilter(filter.id)}
                    style={[styles.studyFilter, active && styles.studyFilterActive]}
                  >
                    <Text style={[styles.studyFilterCount, active && styles.studyFilterCountActive]}>
                      {filter.count}
                    </Text>
                    <Text style={[styles.studyFilterLabel, active && styles.studyFilterLabelActive]}>
                      {filter.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {showCompletion ? (
            <View style={styles.completionCard}>
              <CheckCircle2 size={44} color={theme.colors.goodText} />
              <Text style={styles.completionTitle}>Hoàn thành lượt học!</Text>
              <Text style={styles.completionSubtitle}>
                Tiến độ và XP đã được lưu. Bạn có thể chọn một chủ đề khác hoặc xem lại kho từ.
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setShowCompletion(false);
                  setActiveCardId(null);
                }}
                style={styles.continueBtn}
              >
                <Text style={styles.continueBtnText}>Bắt đầu lượt tiếp theo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setView('library')}
                style={styles.browseAfterCompletion}
              >
                <Text style={styles.browseAfterCompletionText}>Xem toàn bộ từ vựng</Text>
              </TouchableOpacity>
            </View>
          ) : currentCard ? (
            <>
              <View style={styles.progressContainer}>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressText}>
                    Thẻ {currentCardIndex + 1} / {studyCards.length}
                  </Text>
                  <Text style={styles.progressPercent}>
                    {Math.round(((currentCardIndex + 1) / studyCards.length) * 100)}%
                  </Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${((currentCardIndex + 1) / studyCards.length) * 100}%` },
                    ]}
                  />
                </View>
              </View>

              <View style={[styles.card, isFlipped && styles.cardFlipped]}>
                <View style={styles.cardHeader}>
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>{currentCard.topic.toUpperCase()}</Text>
                  </View>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Nghe phát âm ${currentCard.word}`}
                    onPress={handleSpeakWord}
                    style={styles.audioPreview}
                  >
                    <Volume2 size={16} color={theme.colors.primary} />
                    <Text style={styles.audioText}>Nghe từ</Text>
                  </TouchableOpacity>
                </View>
                {speechError && <Text style={styles.speechErrorText}>{speechError}</Text>}

                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={isFlipped ? 'Lật lại mặt từ' : 'Xem nghĩa từ'}
                  activeOpacity={0.92}
                  style={styles.cardTapArea}
                  onPress={handleFlipCard}
                >
                  {!isFlipped ? (
                    <View style={styles.cardFrontContent}>
                      <Text style={styles.wordText}>{currentCard.word}</Text>
                      <Text style={styles.phoneticText}>{currentCard.phonetic}</Text>
                      <View style={styles.cardHint}>
                        <RotateCw size={13} color={theme.colors.textSecondary} />
                        <Text style={styles.flipHintText}>Chạm thẻ để xem nghĩa và ví dụ</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.cardBackContent}>
                      <Text style={styles.meaningLabel}>Ý nghĩa</Text>
                      <Text style={styles.meaningText}>{currentCard.meaningVi}</Text>
                      <View style={styles.exampleWrapper}>
                        <Text style={styles.exampleEn}>"{currentCard.exampleEn}"</Text>
                        <Text style={styles.exampleVi}>{currentCard.exampleVi}</Text>
                      </View>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.emptyContainer}>
              <CheckCircle2 size={48} color={theme.colors.primary} />
              <Text style={styles.emptyTitle}>
                {studyFilter === 'due' ? 'Bạn đã ôn hết thẻ đến hạn' : 'Chưa có từ trong bộ lọc này'}
              </Text>
              <Text style={styles.emptySub}>
                Chọn “Tất cả” hoặc “Từ mới”, hay duyệt kho từ để tự chọn nội dung.
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setView('library')}
                style={styles.emptyAction}
              >
                <Text style={styles.emptyActionText}>Duyệt kho từ vựng</Text>
              </TouchableOpacity>
            </View>
          )}

          {isAiLoading && (
            <View style={styles.aiLoadingBox}>
              <ActivityIndicator color={theme.colors.primary} size="small" />
              <Text style={styles.aiLoadingText}>Mô hình AI đang phân tích phản xạ...</Text>
            </View>
          )}

          {aiSuggestion && (
            <View style={styles.aiResultCard}>
              <View style={styles.aiResultHeader}>
                <View style={styles.aiBrainIcon}>
                  <Brain size={18} color="#FFFDF9" />
                </View>
                <Text style={styles.aiResultTitle}>
                  {aiSuggestion.source === 'model'
                    ? 'Phân tích từ Mô hình Học máy'
                    : 'Gợi ý học tập dự phòng'}
                </Text>
                <View style={styles.confidenceTag}>
                  <Text style={styles.confidenceText}>
                    Độ chắc: {(aiSuggestion.success_probability * 100).toFixed(0)}%
                  </Text>
                </View>
              </View>
              <Text style={styles.aiFactorText}>{aiSuggestion.key_factor}</Text>
              <View style={styles.aiActionRow}>
                {aiSuggestion.recommended_action === 'challenge_mode' ? (
                  <View style={[styles.actionPill, { backgroundColor: '#EAF4EE' }]}>
                    <ArrowUpRight size={14} color="#276749" />
                    <Text style={[styles.actionPillText, { color: '#276749' }]}>
                      Đề xuất: Chuyển sang thẻ nâng cao
                    </Text>
                  </View>
                ) : aiSuggestion.recommended_action === 'review_now' ? (
                  <View style={[styles.actionPill, { backgroundColor: '#FEF2F2' }]}>
                    <AlertTriangle size={14} color="#991B1B" />
                    <Text style={[styles.actionPillText, { color: '#991B1B' }]}>
                      Đề xuất: Tăng tần suất củng cố
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.actionPill, { backgroundColor: '#F0F9FF' }]}>
                    <CheckCircle2 size={14} color="#0369A1" />
                    <Text style={[styles.actionPillText, { color: '#0369A1' }]}>
                      Đề xuất: Giữ nhịp SRS tiêu chuẩn
                    </Text>
                  </View>
                )}
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.continueBtn}
                onPress={handleNextCard}
                activeOpacity={0.85}
              >
                <Text style={styles.continueBtnText}>
                  {aiSuggestion.recommended_action === 'review_now'
                    ? 'Ưu tiên thẻ cần ôn'
                    : aiSuggestion.recommended_action === 'challenge_mode'
                      ? 'Chuyển sang thẻ nâng cao'
                      : 'Tiếp tục thẻ kế tiếp'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {isFlipped && !aiSuggestion && !isAiLoading && currentCard && (
            <View style={styles.actionContainer}>
              <Text style={styles.actionInstruction}>Bạn nhớ từ này ở mức nào?</Text>
              <View style={styles.buttonsRow}>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.srsBtn, { backgroundColor: theme.colors.againBg }]}
                  onPress={() => void handleReview(1)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.srsBtnTitle, { color: theme.colors.againText }]}>Chưa nhớ</Text>
                  <Text style={[styles.srsBtnSub, { color: theme.colors.againText }]}>Ôn lại sớm</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.srsBtn, { backgroundColor: theme.colors.goodBg }]}
                  onPress={() => void handleReview(4)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.srsBtnTitle, { color: theme.colors.goodText }]}>Đã nhớ</Text>
                  <Text style={[styles.srsBtnSub, { color: theme.colors.goodText }]}>+15 XP</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.srsBtn, { backgroundColor: theme.colors.easyBg }]}
                  onPress={() => void handleReview(5)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.srsBtnTitle, { color: theme.colors.easyText }]}>Rất dễ</Text>
                  <Text style={[styles.srsBtnSub, { color: theme.colors.easyText }]}>+15 XP</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {!isFlipped && currentCard && !aiSuggestion && (
            <View style={styles.promptContainer}>
              <Sparkles size={16} color={theme.colors.primary} />
              <Text style={styles.promptText}>Dành vài giây nhớ nghĩa trước khi lật thẻ.</Text>
              {studyCards.length > 1 && (
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={handleSkipCard}
                  style={styles.skipButton}
                >
                  <Text style={styles.skipButtonText}>Bỏ qua</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

function SummaryChip({
  label,
  count,
  tone,
  onPress,
}: {
  label: string;
  count: number;
  tone?: 'new' | 'due' | 'learned';
  onPress: () => void;
}) {
  const toneStyle =
    tone === 'new'
      ? styles.summaryNew
      : tone === 'due'
        ? styles.summaryDue
        : tone === 'learned'
          ? styles.summaryLearned
          : null;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.summaryChip, toneStyle]}
    >
      <Text style={styles.summaryCount}>{count}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    padding: 18,
    paddingBottom: 42,
    flexGrow: 1,
    alignItems: 'stretch',
  },
  heroCard: {
    overflow: 'hidden',
    padding: 20,
    marginBottom: 14,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  heroCopy: {
    marginBottom: 18,
  },
  heroEyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: theme.colors.textPrimary,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 6,
  },
  heroSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  heroStatLabel: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  heroStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: theme.colors.border,
  },
  viewSwitch: {
    flexDirection: 'row',
    gap: 7,
    padding: 4,
    marginBottom: 16,
    borderRadius: 15,
    backgroundColor: '#F0EAE2',
  },
  viewButton: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  viewButtonActive: {
    backgroundColor: theme.colors.surface,
    shadowColor: '#342820',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  viewButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  viewButtonTextActive: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  sectionLabel: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 5,
  },
  topicFilterWrapper: {
    width: '100%',
    marginBottom: 12,
  },
  topicScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  topicPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  topicPillActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  topicPillEmoji: {
    fontSize: 14,
  },
  topicPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  topicPillTextActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  topicCount: {
    minWidth: 20,
    overflow: 'hidden',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
    color: theme.colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  topicCountActive: {
    color: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  libraryPanel: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  libraryHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  panelTitle: {
    color: theme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: theme.colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  libraryIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: theme.colors.primaryLight,
  },
  searchBox: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 9,
    color: theme.colors.textPrimary,
    fontSize: 12,
  },
  clearSearch: {
    width: 25,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: theme.colors.border,
  },
  clearSearchText: {
    color: theme.colors.textSecondary,
    fontSize: 19,
    lineHeight: 21,
  },
  librarySummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginVertical: 13,
  },
  summaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
  },
  summaryNew: {
    backgroundColor: '#F2EAF8',
  },
  summaryDue: {
    backgroundColor: theme.colors.streakBg,
  },
  summaryLearned: {
    backgroundColor: theme.colors.levelBg,
  },
  summaryCount: {
    color: theme.colors.textPrimary,
    fontSize: 10,
    fontWeight: '800',
  },
  summaryLabel: {
    color: theme.colors.textSecondary,
    fontSize: 10,
  },
  libraryHint: {
    color: theme.colors.textMuted,
    fontSize: 10,
    marginBottom: 8,
  },
  wordList: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
  },
  wordRow: {
    minHeight: 75,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubtle,
  },
  wordRowMain: {
    flex: 1,
    minWidth: 0,
  },
  wordTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 7,
  },
  wordName: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  wordPhonetic: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontStyle: 'italic',
  },
  wordMeaning: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  wordTopic: {
    color: theme.colors.primary,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 4,
  },
  wordStatus: {
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 9,
  },
  statusNew: {
    backgroundColor: '#F2EAF8',
  },
  statusDue: {
    backgroundColor: theme.colors.streakBg,
  },
  statusLearned: {
    backgroundColor: theme.colors.levelBg,
  },
  wordStatusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  statusTextNew: {
    color: '#6B46C1',
  },
  statusTextDue: {
    color: theme.colors.streakText,
  },
  statusTextLearned: {
    color: theme.colors.levelText,
  },
  noResults: {
    alignItems: 'center',
    gap: 8,
    padding: 26,
  },
  noResultsText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  filterPanel: {
    padding: 15,
    marginBottom: 16,
    borderRadius: 18,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  studyFilters: {
    flexDirection: 'row',
    gap: 7,
  },
  studyFilter: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  studyFilterActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: '#E4C9B8',
  },
  studyFilterCount: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  studyFilterCountActive: {
    color: theme.colors.primary,
  },
  studyFilterLabel: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    fontWeight: '600',
    marginTop: 3,
  },
  studyFilterLabelActive: {
    color: theme.colors.primary,
  },
  completionCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  completionTitle: {
    color: theme.colors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 13,
  },
  completionSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 17,
  },
  browseAfterCompletion: {
    paddingVertical: 12,
  },
  browseAfterCompletionText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressPercent: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 11,
  },
  progressText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
  card: {
    width: '100%',
    minHeight: 320,
    maxWidth: 700,
    alignSelf: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 28,
    padding: 26,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#2E2824',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
    justifyContent: 'space-between',
  },
  cardTapArea: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: 14,
  },
  cardFlipped: {
    backgroundColor: '#FAF5EE',
    borderColor: theme.colors.primaryLight,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagBadge: {
    backgroundColor: theme.colors.background,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 0.8,
  },
  flipHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.background,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  flipHintText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  cardFrontContent: {
    alignItems: 'center',
    marginVertical: 28,
  },
  wordText: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  phoneticText: {
    fontSize: 17,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: 18,
  },
  audioPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.primaryLight,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
  },
  audioText: {
    fontSize: 13,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  speechErrorText: {
    color: '#B91C1C',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  cardBackContent: {
    marginVertical: 14,
  },
  meaningLabel: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  meaningText: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.primary,
    marginTop: 4,
    marginBottom: 14,
  },
  exampleWrapper: {
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  exampleEn: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    fontWeight: '600',
    marginBottom: 6,
  },
  exampleVi: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  cardHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  aiLoadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    backgroundColor: theme.colors.surface,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  aiLoadingText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  aiResultCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#2E2824',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  aiResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  aiBrainIcon: {
    backgroundColor: theme.colors.primary,
    padding: 6,
    borderRadius: 10,
  },
  aiResultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    flex: 1,
  },
  confidenceTag: {
    backgroundColor: theme.colors.primaryLight,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  confidenceText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  aiFactorText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 14,
    lineHeight: 18,
  },
  aiActionRow: {
    marginBottom: 16,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  actionPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  continueBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  continueBtnText: {
    color: '#FFFDF9',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyAction: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginTop: 15,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryLight,
  },
  emptyActionText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  skipButton: {
    marginLeft: 'auto',
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  skipButtonText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  actionContainer: {
    width: '100%',
    marginTop: 22,
  },
  actionInstruction: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  srsBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
  },
  srsBtnTitle: {
    fontWeight: '700',
    fontSize: 13,
  },
  srsBtnSub: {
    fontSize: 11,
    marginTop: 2,
    opacity: 0.85,
  },
  promptContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 28,
  },
  promptText: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  emptyContainer: {
    width: '100%',
    minHeight: 250,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginTop: 14,
  },
  emptySub: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
});

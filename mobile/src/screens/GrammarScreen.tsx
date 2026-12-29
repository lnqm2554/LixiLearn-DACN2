import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react-native';
import { GRAMMAR_TENSES, GrammarTense } from '../constants/grammarTenses';
import { theme } from '../constants/theme';

type GrammarView = 'list' | 'detail' | 'quiz' | 'result';

export default function GrammarScreen() {
  const { width } = useWindowDimensions();
  const [view, setView] = useState<GrammarView>('list');
  const [selectedTense, setSelectedTense] = useState<GrammarTense | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);

  const contentWidth = width >= 860 ? 760 : '100%' as const;
  const answeredCount = answers.filter((answer) => answer !== null).length;
  let correctCount = 0;
  if (selectedTense) {
    for (let index = 0; index < answers.length; index += 1) {
      if (answers[index] === selectedTense.questions[index]?.correctIndex) {
        correctCount += 1;
      }
    }
  }

  const openTense = (tense: GrammarTense) => {
    setSelectedTense(tense);
    setAnswers([]);
    setView('detail');
  };

  const startQuiz = () => {
    if (!selectedTense) return;
    setAnswers(new Array(selectedTense.questions.length).fill(null));
    setView('quiz');
  };

  const selectAnswer = (questionIndex: number, optionIndex: number) => {
    setAnswers((current) =>
      current.map((answer, index) => (index === questionIndex ? optionIndex : answer))
    );
  };

  const submitQuiz = () => {
    setView('result');
  };

  const backToList = () => {
    setView('list');
    setSelectedTense(null);
    setAnswers([]);
  };

  if (view === 'list') {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={[styles.centerContent, { width: contentWidth }]}>
          <View style={styles.pageHeader}>
            <View style={styles.headerIcon}>
              <BookOpen size={22} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pageTitle}>Tra cứu ngữ pháp</Text>
              <Text style={styles.pageSubtitle}>13 thì tiếng Anh cơ bản • lý thuyết & bài tập</Text>
            </View>
          </View>

          {GRAMMAR_TENSES.map((tense, index) => (
            <TouchableOpacity
              key={tense.id}
              accessibilityRole="button"
              accessibilityLabel={`Mở ${tense.title}`}
              style={styles.tenseRow}
              activeOpacity={0.75}
              onPress={() => openTense(tense)}
            >
              <View style={styles.tenseIndex}>
                <Text style={styles.tenseIndexText}>{index + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tenseRowTitle}>{tense.title}</Text>
                <Text style={styles.tenseRowMeta}>{tense.questions.length} câu bài tập ôn luyện</Text>
              </View>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  if (!selectedTense) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.centerContent, { width: contentWidth }]}>
        <View style={styles.toolbar}>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.backButton}
            onPress={view === 'detail' ? backToList : () => setView('detail')}
          >
            <ArrowLeft size={18} color={theme.colors.primary} />
            <Text style={styles.backButtonText}>
              {view === 'detail' ? 'Tất cả thì' : 'Quay lại lý thuyết'}
            </Text>
          </TouchableOpacity>
          {view !== 'detail' && (
            <Text style={styles.progressText}>
              {view === 'quiz'
                ? `${answeredCount}/${selectedTense.questions.length} câu`
                : 'Kết quả'}
            </Text>
          )}
        </View>

        {view === 'detail' && (
          <>
            <View style={styles.detailHero}>
              <Text style={styles.detailEyebrow}>NGỮ PHÁP TIẾNG ANH</Text>
              <Text style={styles.detailTitle}>{selectedTense.title}</Text>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Công thức</Text>
              <View style={styles.formulaBox}>
                {selectedTense.formula.split('\n').map((line) => (
                  <Text key={line} style={styles.formulaText}>{line}</Text>
                ))}
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Cách dùng</Text>
              {selectedTense.uses.map((item) => (
                <View key={item} style={styles.bulletRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Dấu hiệu nhận biết</Text>
              <View style={styles.chipsRow}>
                {selectedTense.signalWords.map((word) => (
                  <View key={word} style={styles.chip}>
                    <Text style={styles.chipText}>{word}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Ví dụ</Text>
              {selectedTense.examples.map((item) => (
                <Text key={item} style={styles.exampleText}>“{item}”</Text>
              ))}
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              style={styles.primaryButton}
              activeOpacity={0.85}
              onPress={startQuiz}
            >
              <ClipboardCheck size={18} color="#FFFDF9" />
              <Text style={styles.primaryButtonText}>Bài tập ôn luyện</Text>
            </TouchableOpacity>
          </>
        )}

        {view === 'quiz' && (
          <>
            <View style={styles.detailHero}>
              <Text style={styles.detailEyebrow}>BÀI TẬP ÔN LUYỆN</Text>
              <Text style={styles.detailTitle}>{selectedTense.shortTitle}</Text>
            </View>
            {selectedTense.questions.map((question, questionIndex) => (
              <View key={question.id} style={styles.questionCard}>
                <Text style={styles.questionNumber}>Câu {questionIndex + 1}/{selectedTense.questions.length}</Text>
                <Text style={styles.questionPrompt}>{question.prompt}</Text>
                {question.options.map((option, optionIndex) => {
                  const selected = answers[questionIndex] === optionIndex;
                  return (
                    <TouchableOpacity
                      key={option}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      style={[styles.optionRow, selected && styles.optionSelected]}
                      onPress={() => selectAnswer(questionIndex, optionIndex)}
                    >
                      <View style={[styles.radio, selected && styles.radioSelected]}>
                        {selected && <View style={styles.radioInner} />}
                      </View>
                      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
            <TouchableOpacity
              accessibilityRole="button"
              disabled={answeredCount !== selectedTense.questions.length}
              style={[
                styles.primaryButton,
                answeredCount !== selectedTense.questions.length && styles.disabledButton,
              ]}
              onPress={submitQuiz}
            >
              <CheckCircle2 size={18} color="#FFFDF9" />
              <Text style={styles.primaryButtonText}>
                Nộp bài {answeredCount}/{selectedTense.questions.length}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {view === 'result' && (
          <>
            <View style={styles.resultHero}>
              <Text style={styles.detailEyebrow}>KẾT QUẢ BÀI TẬP</Text>
              <Text style={styles.scoreText}>{correctCount}/{selectedTense.questions.length}</Text>
              <Text style={styles.resultTitle}>
                {correctCount === selectedTense.questions.length
                  ? 'Xuất sắc — bạn đã nắm chắc thì này!'
                  : correctCount >= 3
                    ? 'Làm tốt — xem lại phần giải thích bên dưới.'
                    : 'Cần ôn lại lý thuyết một lần nữa.'}
              </Text>
            </View>

            {selectedTense.questions.map((question, questionIndex) => {
              const selected = answers[questionIndex];
              const isCorrect = selected === question.correctIndex;
              return (
                <View key={question.id} style={[styles.questionCard, isCorrect ? styles.correctCard : styles.wrongCard]}>
                  <Text style={[styles.answerStatus, isCorrect ? styles.correctStatus : styles.wrongStatus]}>
                    {isCorrect ? 'Đúng' : 'Chưa đúng'}
                  </Text>
                  <Text style={styles.questionPrompt}>{question.prompt}</Text>
                  <Text style={styles.answerText}>
                    Bạn chọn: {selected === null ? 'Chưa chọn' : question.options[selected]}
                  </Text>
                  {!isCorrect && (
                    <Text style={styles.answerText}>
                      Đáp án đúng: {question.options[question.correctIndex]}
                    </Text>
                  )}
                  <Text style={styles.explanationText}>{question.explanation}</Text>
                </View>
              );
            })}

            <TouchableOpacity
              accessibilityRole="button"
              style={styles.primaryButton}
              onPress={startQuiz}
            >
              <RotateCcw size={18} color="#FFFDF9" />
              <Text style={styles.primaryButtonText}>Làm lại bài tập</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 22, paddingBottom: 40, alignItems: 'center' },
  centerContent: { alignSelf: 'center' },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: { color: theme.colors.textPrimary, fontSize: 24, fontWeight: '800' },
  pageSubtitle: { color: theme.colors.textSecondary, fontSize: 13, marginTop: 3 },
  tenseRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  tenseIndex: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenseIndexText: { color: theme.colors.primary, fontWeight: '800', fontSize: 14 },
  tenseRowTitle: { color: theme.colors.textPrimary, fontSize: 14, fontWeight: '700' },
  tenseRowMeta: { color: theme.colors.textSecondary, fontSize: 12, marginTop: 3 },
  rowArrow: { color: theme.colors.primary, fontSize: 26, lineHeight: 30 },
  toolbar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  backButtonText: { color: theme.colors.primary, fontWeight: '700', fontSize: 13 },
  progressText: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '700' },
  detailHero: {
    width: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
  },
  detailEyebrow: { color: '#FCEFE8', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  detailTitle: { color: '#FFFDF9', fontSize: 21, fontWeight: '800', marginTop: 6 },
  sectionCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: { color: theme.colors.textPrimary, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  formulaBox: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
    padding: 12,
  },
  formulaText: { color: theme.colors.accent, fontSize: 14, lineHeight: 23, fontWeight: '600' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  bullet: { color: theme.colors.primary, fontSize: 16, width: 18 },
  bulletText: { flex: 1, color: theme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: theme.colors.primaryLight,
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 11,
  },
  chipText: { color: theme.colors.primary, fontSize: 12, fontWeight: '700' },
  exampleText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 5,
    fontStyle: 'italic',
  },
  primaryButton: {
    width: '100%',
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  primaryButtonText: { color: '#FFFDF9', fontSize: 15, fontWeight: '800' },
  disabledButton: { opacity: 0.45 },
  questionCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  questionNumber: { color: theme.colors.primary, fontSize: 11, fontWeight: '800', marginBottom: 6 },
  questionPrompt: { color: theme.colors.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 12, lineHeight: 22 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  optionSelected: { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: theme.colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioSelected: { borderColor: theme.colors.primary },
  radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.primary },
  optionText: { color: theme.colors.textSecondary, fontSize: 14 },
  optionTextSelected: { color: theme.colors.primary, fontWeight: '700' },
  resultHero: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryLight,
    borderRadius: 20,
    padding: 22,
    marginBottom: 14,
  },
  scoreText: { color: theme.colors.primary, fontSize: 38, fontWeight: '900', marginTop: 4 },
  resultTitle: { color: theme.colors.textPrimary, fontSize: 14, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  correctCard: { borderColor: '#A7CBB8', backgroundColor: '#F5FAF7' },
  wrongCard: { borderColor: '#E8BFB5', backgroundColor: '#FFF8F6' },
  answerStatus: { fontSize: 12, fontWeight: '800', marginBottom: 6 },
  correctStatus: { color: theme.colors.levelText },
  wrongStatus: { color: theme.colors.againText },
  answerText: { color: theme.colors.textSecondary, fontSize: 13, marginBottom: 4 },
  explanationText: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
});

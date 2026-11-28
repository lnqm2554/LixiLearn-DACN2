import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Crown, Flame, Trophy } from 'lucide-react-native';
import { theme } from '../constants/theme';
import { useUserStore } from '../store/useUserStore';
import { getCurrentWeekXP } from '../utils/leaderboard';
import { subscribeToLeaderboard } from '../services/leaderboardCloud';
import {
  getLearnerRank,
  getLeaderboardScore,
  sortLeaderboardEntries,
  type LeaderboardEntry,
  type LeaderboardPeriod,
} from '../services/leaderboardData';

export default function LeaderboardScreen() {
  const user = useUserStore((state) => state.user);
  const xpHistory = useUserStore((state) => state.xpHistory);
  const [period, setPeriod] = useState<LeaderboardPeriod>('weekly');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setErrorMessage(null);
    return subscribeToLeaderboard(
      period,
      (nextEntries) => {
        setEntries(sortLeaderboardEntries(nextEntries, period));
        setIsLoading(false);
      },
      (error) => {
        console.error('[Leaderboard] Unable to load rankings:', error);
        setErrorMessage(error.message);
        setIsLoading(false);
      }
    );
  }, [period]);

  const rank = getLearnerRank(entries, user.id);
  const currentEntry = entries.find((entry) => entry.id === user.id);
  const currentScore = currentEntry
    ? getLeaderboardScore(currentEntry, period)
    : period === 'weekly'
      ? getCurrentWeekXP(xpHistory)
      : user.xp;
  const podium = entries.slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.periodSwitch}>
        <PeriodButton
          active={period === 'weekly'}
          label="Tuần này"
          onPress={() => setPeriod('weekly')}
        />
        <PeriodButton
          active={period === 'allTime'}
          label="Toàn khóa"
          onPress={() => setPeriod('allTime')}
        />
      </View>

      <View style={styles.liveLabel}>
        <View style={styles.liveDot} />
        <Text style={styles.liveLabelText}>Thứ hạng đồng bộ trực tiếp từ Firebase</Text>
      </View>

      {errorMessage ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>
            Không thể tải bảng xếp hạng: {errorMessage}
          </Text>
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.stateCard}>
          <ActivityIndicator color={theme.colors.primary} />
          <Text style={styles.stateText}>Đang tải thứ hạng...</Text>
        </View>
      ) : entries.length === 0 && !errorMessage ? (
        <View style={styles.stateCard}>
          <Trophy size={34} color={theme.colors.primary} />
          <Text style={styles.emptyTitle}>Bắt đầu cuộc đua học tập</Text>
          <Text style={styles.stateText}>
            Hoàn thành một lượt học để ghi điểm. Các thành viên khác sẽ xuất hiện khi họ
            đăng nhập và tham gia học.
          </Text>
        </View>
      ) : null}

      {!isLoading && podium.length > 0 ? (
        <View style={styles.podiumCard}>
          <Text style={styles.sectionEyebrow}>
            {period === 'weekly' ? 'THÀNH TÍCH TUẦN NÀY' : 'THÀNH TÍCH TÍCH LŨY'}
          </Text>
          <View style={styles.podium}>
            {podium[1] ? (
              <PodiumItem
                entry={podium[1]}
                period={period}
                place={2}
                currentUserId={user.id}
              />
            ) : <View style={styles.podiumItem} />}
            {podium[0] ? (
              <PodiumItem
                entry={podium[0]}
                period={period}
                place={1}
                currentUserId={user.id}
              />
            ) : null}
            {podium[2] ? (
              <PodiumItem
                entry={podium[2]}
                period={period}
                place={3}
                currentUserId={user.id}
              />
            ) : <View style={styles.podiumItem} />}
          </View>
        </View>
      ) : null}

      <View style={styles.currentUserCard}>
        <View style={styles.currentUserLeft}>
          <View style={styles.currentRankBadge}>
            <Text style={styles.currentRankText}>
              {rank ? `#${rank}` : entries.length >= 100 ? '100+' : '—'}
            </Text>
          </View>
          <View style={styles.currentUserInfo}>
            <Text style={styles.currentUserName}>{user.name} (Bạn)</Text>
            <Text style={styles.currentUserSub}>
              {rank
                ? 'Thứ hạng của bạn'
                : entries.length >= 100
                  ? 'Ngoài top 100 · tiếp tục học để tăng điểm'
                  : 'Điểm sẽ đồng bộ sau hoạt động học tiếp theo'}
            </Text>
          </View>
        </View>
        <View style={styles.currentUserRight}>
          <Text style={styles.currentUserXp}>{currentScore} XP</Text>
          <View style={styles.streakSmall}>
            <Flame size={14} color={theme.colors.streakText} />
            <Text style={styles.streakSmallText}>{user.streak} ngày</Text>
          </View>
        </View>
      </View>

      <View style={styles.listCard}>
        <View style={styles.listHeader}>
          <View>
            <Text style={styles.listTitle}>
              {period === 'weekly' ? 'Người học tích cực' : 'Bảng vàng toàn khóa'}
            </Text>
            <Text style={styles.listSubtitle}>
              {entries.length} tài khoản{entries.length === 100 ? ' · hiển thị top 100' : ''}
            </Text>
          </View>
          <Trophy size={20} color={theme.colors.primary} />
        </View>

        {entries.map((entry, index) => {
          const isCurrentUser = entry.id === user.id;
          return (
            <View
              key={entry.id}
              style={[
                styles.rankRow,
                isCurrentUser && styles.rankRowActive,
                index === entries.length - 1 && styles.lastRankRow,
              ]}
            >
              <Text style={[styles.rankNumber, index < 3 && styles.topRankNumber]}>
                {String(index + 1).padStart(2, '0')}
              </Text>
              <View style={styles.studentInfo}>
                <Text style={[styles.studentName, isCurrentUser && styles.currentStudentName]}>
                  {entry.displayName}{isCurrentUser ? ' · Bạn' : ''}
                </Text>
                <Text style={styles.studentCaption}>
                  {period === 'weekly' ? 'XP trong tuần' : 'XP tích lũy'}
                </Text>
              </View>
              <View style={styles.studentStats}>
                <View style={styles.streakPill}>
                  <Flame size={12} color={theme.colors.streakText} />
                  <Text style={styles.streakText}>{entry.streak} ngày</Text>
                </View>
                <Text style={styles.xpText}>{getLeaderboardScore(entry, period)} XP</Text>
              </View>
            </View>
          );
        })}
      </View>
      <Text style={styles.footnote}>
        Bảng hiển thị tên và điểm học tập; email và thông tin tài khoản không được công khai.
      </Text>
    </ScrollView>
  );
}

function PeriodButton({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.periodButton, active && styles.periodButtonActive]}
    >
      <Text style={[styles.periodLabel, active && styles.periodLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function PodiumItem({
  entry,
  period,
  place,
  currentUserId,
}: {
  entry: LeaderboardEntry;
  period: LeaderboardPeriod;
  place: number;
  currentUserId: string;
}) {
  const color = place === 1 ? '#B7791F' : place === 2 ? '#64748B' : '#B45309';
  const height = place === 1 ? 108 : place === 2 ? 82 : 64;

  return (
    <View style={[styles.podiumItem, place === 1 && styles.podiumWinner]}>
      {place === 1 ? <Crown size={22} color={color} style={styles.crown} /> : null}
      <View style={[styles.podiumBadge, { borderColor: `${color}55` }]}>
        <Text style={[styles.podiumPlace, { color }]}>{place}</Text>
      </View>
      <Text style={styles.podiumName} numberOfLines={1}>{entry.displayName}</Text>
      <Text style={styles.podiumXp}>
        {getLeaderboardScore(entry, period)} XP{entry.id === currentUserId ? ' · Bạn' : ''}
      </Text>
      <View style={[styles.podiumPillar, { height, borderColor: `${color}44` }]}>
        <Text style={[styles.podiumPillarLabel, { color }]}>
          {place === 1 ? 'Quán quân' : place === 2 ? 'Hạng nhì' : 'Hạng ba'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 44,
  },
  periodSwitch: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  periodButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 12,
  },
  periodButtonActive: {
    backgroundColor: theme.colors.primaryLight,
  },
  periodLabel: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  periodLabelActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  liveLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 14,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },
  liveLabelText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
  },
  errorCard: {
    padding: 14,
    marginBottom: 16,
    borderRadius: 14,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 18,
  },
  stateCard: {
    alignItems: 'center',
    gap: 12,
    padding: 28,
    marginBottom: 18,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  stateText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  podiumCard: {
    padding: 18,
    paddingBottom: 0,
    marginBottom: 18,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionEyebrow: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    textAlign: 'center',
    marginBottom: 18,
  },
  podium: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 8,
  },
  podiumItem: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  podiumWinner: {
    zIndex: 1,
  },
  crown: {
    marginBottom: 4,
  },
  podiumBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
    borderWidth: 1,
    backgroundColor: theme.colors.background,
  },
  podiumPlace: {
    fontSize: 14,
    fontWeight: '800',
  },
  podiumName: {
    maxWidth: '100%',
    color: theme.colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  podiumXp: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    marginBottom: 8,
  },
  podiumPillar: {
    width: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
    borderWidth: 1,
    borderBottomWidth: 0,
    backgroundColor: '#FAF7F1',
  },
  podiumPillarLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  currentUserCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: '#FEF4E8',
    borderWidth: 1,
    borderColor: '#FBD38D',
  },
  currentUserLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  currentRankBadge: {
    minWidth: 42,
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
  },
  currentRankText: {
    color: '#FFFDF9',
    fontSize: 13,
    fontWeight: '800',
  },
  currentUserInfo: {
    flex: 1,
    minWidth: 0,
  },
  currentUserName: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  currentUserSub: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  currentUserRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  currentUserXp: {
    color: theme.colors.primary,
    fontSize: 15,
    fontWeight: '800',
  },
  streakSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 3,
  },
  streakSmallText: {
    color: theme.colors.streakText,
    fontSize: 10,
    fontWeight: '600',
  },
  listCard: {
    paddingHorizontal: 16,
    paddingVertical: 17,
    borderRadius: 21,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  listTitle: {
    color: theme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  listSubtitle: {
    color: theme.colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubtle,
  },
  lastRankRow: {
    borderBottomWidth: 0,
  },
  rankRowActive: {
    marginHorizontal: -7,
    paddingHorizontal: 7,
    borderRadius: 12,
    backgroundColor: '#FAF5EE',
  },
  rankNumber: {
    width: 30,
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  topRankNumber: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  studentInfo: {
    flex: 1,
    minWidth: 0,
  },
  studentName: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  currentStudentName: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  studentCaption: {
    color: theme.colors.textMuted,
    fontSize: 10,
    marginTop: 3,
  },
  studentStats: {
    alignItems: 'flex-end',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 7,
    marginBottom: 3,
    borderRadius: 9,
    backgroundColor: theme.colors.streakBg,
  },
  streakText: {
    color: theme.colors.streakText,
    fontSize: 9,
    fontWeight: '600',
  },
  xpText: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  footnote: {
    color: theme.colors.textMuted,
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    paddingHorizontal: 12,
    marginTop: 14,
  },
});

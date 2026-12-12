import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getDashboardSummary } from '../services/api';
import { COLORS } from '../theme/colors';
import { AuthSession, DashboardSummary, ScreenName } from '../types';

interface DashboardScreenProps {
  session: AuthSession;
  onNavigate: (screen: ScreenName) => void;
  onLogout: () => void;
}

const ANDROID_STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;

export function DashboardScreen({ session, onNavigate, onLogout }: DashboardScreenProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = useCallback(async () => {
    try {
      const data = await getDashboardSummary(session.resident.id);
      setSummary(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session.resident.id]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const onRefresh = () => {
    setRefreshing(true);
    void loadSummary();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Alumavu Residents</Text>
          <Text style={styles.headerSubtitle}>
            ആൽമാവ് റസിഡന്റ്സ് അസോസിയേഷൻ • {session.resident.houseNumber}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {summary?.demoMode ? (
          <View style={styles.demoChip}>
            <Text style={styles.demoChipText}>Offline / Demo Mode • Local Storage Active</Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : summary ? (
          <>
            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Association Reserve Balance</Text>
              <Text style={styles.balanceAmount}>
                ₹{summary.associationBalance.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.balanceMeta}>
                Monthly Collection Rate: {summary.monthlyCollectionRate}%
              </Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Your Pending Dues</Text>
                <Text style={[styles.statValue, summary.pendingDues > 0 && styles.dangerValue]}>
                  ₹{summary.pendingDues.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Active Chitties</Text>
                <Text style={styles.statValue}>{summary.activeChittyCount}</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => onNavigate('Chitty')}
              >
                <Text style={styles.actionTitle}>Chitty Funds</Text>
                <Text style={styles.actionSub}>Installments & draws</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => onNavigate('FeesAndEvents')}
              >
                <Text style={styles.actionTitle}>Fees & Events</Text>
                <Text style={styles.actionSub}>Maintenance & RSVP</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionTile}
                onPress={() => onNavigate('TransparencyLedger')}
              >
                <Text style={styles.actionTitle}>Transparency Ledger</Text>
                <Text style={styles.actionSub}>Income & expenses</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Notice Board</Text>
            {summary.announcements.map((item) => (
              <View key={item.id} style={styles.noticeCard}>
                <View style={styles.noticeTop}>
                  <Text style={styles.noticeCategory}>{item.category}</Text>
                  <Text style={styles.noticeDate}>{item.date}</Text>
                </View>
                <Text style={styles.noticeTitle}>{item.title}</Text>
                <Text style={styles.noticeMalayalam}>{item.malayalamTitle}</Text>
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingTop: ANDROID_STATUS_BAR_HEIGHT,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: COLORS.primaryLight,
    fontSize: 12,
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  demoChip: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  demoChipText: {
    color: '#92400E',
    fontSize: 11,
    fontWeight: '600',
  },
  loader: {
    marginTop: 40,
  },
  balanceCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
  },
  balanceLabel: {
    color: COLORS.primaryLight,
    fontSize: 12,
    fontWeight: '600',
  },
  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginVertical: 6,
  },
  balanceMeta: {
    color: '#A7F3D0',
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  dangerValue: {
    color: COLORS.danger,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  actionsGrid: {
    gap: 10,
    marginBottom: 20,
  },
  actionTile: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actionSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  noticeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  noticeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  noticeCategory: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  noticeDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  noticeMalayalam: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
});

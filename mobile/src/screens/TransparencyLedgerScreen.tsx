import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getTransparencyLedger } from '../services/api';
import { COLORS } from '../theme/colors';
import { LedgerPayload } from '../types';

interface TransparencyLedgerScreenProps {
  onBack: () => void;
}

const ANDROID_STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;

export function TransparencyLedgerScreen({ onBack }: TransparencyLedgerScreenProps) {
  const [ledger, setLedger] = useState<LedgerPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const loadLedger = useCallback(async () => {
    try {
      const payload = await getTransparencyLedger();
      setLedger(payload);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLedger();
  }, [loadLedger]);

  const filteredEntries =
    ledger?.entries.filter((entry) => (filter === 'all' ? true : entry.type === filter)) ?? [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transparency Ledger</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : ledger ? (
          <>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Income</Text>
                <Text style={[styles.summaryValue, styles.incomeText]}>
                  +₹{ledger.totalIncome.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Expense</Text>
                <Text style={[styles.summaryValue, styles.expenseText]}>
                  -₹{ledger.totalExpense.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            <View style={styles.filterRow}>
              {(['all', 'income', 'expense'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.filterBtn, filter === tab && styles.filterBtnActive]}
                  onPress={() => setFilter(tab)}
                >
                  <Text
                    style={[
                      styles.filterBtnText,
                      filter === tab && styles.filterBtnTextActive,
                    ]}
                  >
                    {tab === 'all' ? 'All' : tab === 'income' ? 'Income' : 'Expenses'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {filteredEntries.map((entry) => (
              <View key={entry.id} style={styles.entryCard}>
                <View style={styles.entryTop}>
                  <Text style={styles.entryCategory}>{entry.category}</Text>
                  <Text style={styles.entryDate}>{entry.date}</Text>
                </View>
                <View style={styles.entryBottom}>
                  <View style={styles.entryDescWrap}>
                    <Text style={styles.entryDesc}>{entry.description}</Text>
                    <Text style={styles.entryRef}>Ref: {entry.reference}</Text>
                  </View>
                  <Text
                    style={[
                      styles.entryAmount,
                      entry.type === 'income' ? styles.incomeText : styles.expenseText,
                    ]}
                  >
                    {entry.type === 'income' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                  </Text>
                </View>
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
  },
  backBtn: {
    marginRight: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 8,
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  loader: {
    marginTop: 40,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  incomeText: {
    color: COLORS.success,
  },
  expenseText: {
    color: COLORS.danger,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterBtnText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  filterBtnTextActive: {
    color: '#FFFFFF',
  },
  entryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  entryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  entryCategory: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  entryDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  entryBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  entryDescWrap: {
    flex: 1,
  },
  entryDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  entryRef: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  entryAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
});

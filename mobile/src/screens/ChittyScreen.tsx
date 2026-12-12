import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getChittyGroups, payChittyInstallment } from '../services/api';
import { COLORS } from '../theme/colors';
import { AuthSession, ChittyGroup } from '../types';

interface ChittyScreenProps {
  session: AuthSession;
  onBack: () => void;
}

const ANDROID_STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;

export function ChittyScreen({ session, onBack }: ChittyScreenProps) {
  const [groups, setGroups] = useState<ChittyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [upiReference, setUpiReference] = useState('');

  const loadChitties = useCallback(async () => {
    try {
      const res = await getChittyGroups(session.resident.id);
      setGroups(res.groups);
    } finally {
      setLoading(false);
    }
  }, [session.resident.id]);

  useEffect(() => {
    void loadChitties();
  }, [loadChitties]);

  const handlePay = async (group: ChittyGroup) => {
    setPayingId(group.id);
    try {
      const res = await payChittyInstallment(
        group.id,
        session.resident.id,
        group.monthlyInstallment
      );
      setGroups(res.groups);
      setUpiReference('');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chitty Funds (ചിട്ടി)</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.refBox}>
            <Text style={styles.refLabel}>Optional UPI / Receipt Reference</Text>
            <TextInput
              style={styles.refInput}
              value={upiReference}
              onChangeText={setUpiReference}
              placeholder="Enter UTR / UPI ref before paying"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
          ) : (
            groups.map((group) => (
              <View key={group.id} style={styles.card}>
                <Text style={styles.cardTitle}>{group.name}</Text>
                <Text style={styles.cardMalayalam}>{group.malayalamName}</Text>

                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>
                    Pool: ₹{group.totalPool.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.metaText}>
                    Month {group.currentMonth}/{group.totalMonths}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>
                    Installment: ₹{group.monthlyInstallment.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.metaText}>Next Draw: {group.nextDrawDate}</Text>
                </View>

                {group.lastWinnerHouse ? (
                  <Text style={styles.winnerText}>
                    Last Draw Winner: House {group.lastWinnerHouse}
                  </Text>
                ) : null}

                {group.myInstallmentPaid ? (
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>This Month Paid ✓</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.payButton}
                    onPress={() => void handlePay(group)}
                    disabled={payingId === group.id}
                  >
                    {payingId === group.id ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.payButtonText}>
                        Record Payment (₹{group.monthlyInstallment.toLocaleString('en-IN')})
                      </Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingTop: ANDROID_STATUS_BAR_HEIGHT,
  },
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  refBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  refLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  refInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  loader: {
    marginTop: 40,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardMalayalam: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  winnerText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 10,
  },
  paidBadge: {
    backgroundColor: COLORS.successLight,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  paidBadgeText: {
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 13,
  },
  payButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});

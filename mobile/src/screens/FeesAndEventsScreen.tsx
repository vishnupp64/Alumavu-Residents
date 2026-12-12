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
import { getFeesAndEvents, payAssociationFee, toggleEventRsvp } from '../services/api';
import { COLORS } from '../theme/colors';
import { AssociationFee, AuthSession, CommunityEvent } from '../types';

interface FeesAndEventsScreenProps {
  session: AuthSession;
  onBack: () => void;
}

const ANDROID_STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;

export function FeesAndEventsScreen({ session, onBack }: FeesAndEventsScreenProps) {
  const [fees, setFees] = useState<AssociationFee[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [paymentNote, setPaymentNote] = useState('');

  const loadData = useCallback(async () => {
    try {
      const payload = await getFeesAndEvents(session.resident.id);
      setFees(payload.fees);
      setEvents(payload.events);
    } finally {
      setLoading(false);
    }
  }, [session.resident.id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handlePayFee = async (feeId: string) => {
    setBusyId(feeId);
    try {
      const payload = await payAssociationFee(feeId, session.resident.id);
      setFees(payload.fees);
      setEvents(payload.events);
      setPaymentNote('');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleRsvp = async (eventId: string) => {
    setBusyId(eventId);
    try {
      const payload = await toggleEventRsvp(eventId, session.resident.id);
      setFees(payload.fees);
      setEvents(payload.events);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fees & Events</Text>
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
          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
          ) : (
            <>
              <Text style={styles.sectionTitle}>Maintenance & Association Fees</Text>
              <View style={styles.noteBox}>
                <Text style={styles.noteLabel}>Payment Reference / Note</Text>
                <TextInput
                  style={styles.noteInput}
                  value={paymentNote}
                  onChangeText={setPaymentNote}
                  placeholder="Optional GPay / PhonePe reference"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>

              {fees.map((fee) => (
                <View key={fee.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{fee.title}</Text>
                    <Text style={styles.amount}>₹{fee.amount.toLocaleString('en-IN')}</Text>
                  </View>
                  <Text style={styles.cardMalayalam}>{fee.malayalamTitle}</Text>
                  <Text style={styles.meta}>Due: {fee.dueDate}</Text>

                  {fee.status === 'Paid' ? (
                    <View style={styles.paidPill}>
                      <Text style={styles.paidText}>
                        Paid {fee.paidAt ? `on ${fee.paidAt}` : ''} ✓
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={() => void handlePayFee(fee.id)}
                      disabled={busyId === fee.id}
                    >
                      {busyId === fee.id ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.primaryBtnText}>Mark Fee Paid</Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <Text style={[styles.sectionTitle, styles.eventsHeading]}>Community Events</Text>
              {events.map((evt) => (
                <View key={evt.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{evt.title}</Text>
                  <Text style={styles.cardMalayalam}>{evt.malayalamTitle}</Text>
                  <Text style={styles.meta}>
                    {evt.date} • {evt.venue}
                  </Text>
                  <Text style={styles.meta}>{evt.rsvpCount} residents attending</Text>

                  <TouchableOpacity
                    style={[styles.rsvpBtn, evt.userAttending && styles.rsvpBtnActive]}
                    onPress={() => void handleToggleRsvp(evt.id)}
                    disabled={busyId === evt.id}
                  >
                    <Text
                      style={[
                        styles.rsvpBtnText,
                        evt.userAttending && styles.rsvpBtnTextActive,
                      ]}
                    >
                      {evt.userAttending ? 'Attending ✓ (Tap to Cancel)' : 'RSVP: Count Me In'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </>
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
  loader: {
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  eventsHeading: {
    marginTop: 10,
  },
  noteBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  noteLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  noteInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  amount: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardMalayalam: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  paidPill: {
    backgroundColor: COLORS.successLight,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  paidText: {
    color: COLORS.success,
    fontSize: 13,
    fontWeight: '700',
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  rsvpBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  rsvpBtnActive: {
    backgroundColor: COLORS.primaryLight,
  },
  rsvpBtnText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  rsvpBtnTextActive: {
    color: COLORS.primaryDark,
  },
});

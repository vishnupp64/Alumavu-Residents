import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, SafeAreaView, StyleSheet } from 'react-native';
import { ChittyScreen } from './src/screens/ChittyScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { FeesAndEventsScreen } from './src/screens/FeesAndEventsScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { TransparencyLedgerScreen } from './src/screens/TransparencyLedgerScreen';
import { getStoredSession, logoutResident } from './src/services/api';
import { COLORS } from './src/theme/colors';
import { AuthSession, ScreenName } from './src/types';

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeScreen, setActiveScreen] = useState<ScreenName>('Dashboard');
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const stored = await getStoredSession();
        if (stored) {
          setSession(stored);
        }
      } finally {
        setBootstrapping(false);
      }
    })();
  }, []);

  const handleLogout = () => {
    void (async () => {
      await logoutResident();
      setSession(null);
      setActiveScreen('Dashboard');
    })();
  };

  if (bootstrapping) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar style="light" backgroundColor={COLORS.primary} />
        <ActivityIndicator size="large" color="#FFFFFF" />
      </SafeAreaView>
    );
  }

  return (
    <>
      <StatusBar style="light" backgroundColor={COLORS.primary} />
      {!session ? (
        <LoginScreen
          onLoginSuccess={(nextSession) => {
            setSession(nextSession);
            setActiveScreen('Dashboard');
          }}
        />
      ) : activeScreen === 'Chitty' ? (
        <ChittyScreen session={session} onBack={() => setActiveScreen('Dashboard')} />
      ) : activeScreen === 'FeesAndEvents' ? (
        <FeesAndEventsScreen session={session} onBack={() => setActiveScreen('Dashboard')} />
      ) : activeScreen === 'TransparencyLedger' ? (
        <TransparencyLedgerScreen onBack={() => setActiveScreen('Dashboard')} />
      ) : (
        <DashboardScreen
          session={session}
          onNavigate={setActiveScreen}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

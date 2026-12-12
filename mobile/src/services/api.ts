import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Announcement,
  AssociationFee,
  AuthSession,
  ChittyGroup,
  CommunityEvent,
  DashboardSummary,
  FeesAndEventsPayload,
  LedgerEntry,
  LedgerPayload,
  ResidentProfile,
} from '../types';

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 6000;

const STORAGE_KEYS = {
  SESSION: '@alumavu/session_v1',
  DEMO_STATE: '@alumavu/demo_state_v1',
} as const;

interface DemoStoreState {
  resident: ResidentProfile;
  announcements: Announcement[];
  chitties: ChittyGroup[];
  fees: AssociationFee[];
  events: CommunityEvent[];
  ledger: LedgerEntry[];
}

const DEFAULT_DEMO_STATE: DemoStoreState = {
  resident: {
    id: 'res-a101',
    houseNumber: 'A-101',
    name: 'Vishnu Prasad',
    malayalamName: 'വിഷ്ണു പ്രസാദ്',
    phone: '+91 98470 12345',
    role: 'resident',
    pendingDues: 750,
    activeChittyCount: 2,
  },
  announcements: [
    {
      id: 'ann-1',
      title: 'Monthly General Body Meeting',
      malayalamTitle: 'പ്രതിമാസ പൊതുയോഗം — ഞായർ 5 PM',
      date: '2026-12-20',
      category: 'Meeting',
    },
    {
      id: 'ann-2',
      title: 'Overhead Water Tank Cleaning',
      malayalamTitle: 'വാട്ടർ ടാങ്ക് ശുചീകരണം',
      date: '2026-12-22',
      category: 'Maintenance',
    },
    {
      id: 'ann-3',
      title: 'LED Streetlight Upgrade Completed',
      malayalamTitle: 'എൽ.ഇ.ഡി തെരുവുവിളക്കുകൾ സ്ഥാപിച്ചു',
      date: '2026-12-10',
      category: 'Notice',
    },
  ],
  chitties: [
    {
      id: 'chitty-1',
      name: 'Alumavu Welfare Chitty #1',
      malayalamName: 'ആൽമാവ് ക്ഷേമ ചിട്ടി #1',
      totalPool: 100000,
      monthlyInstallment: 5000,
      currentMonth: 9,
      totalMonths: 20,
      nextDrawDate: '2026-12-25',
      myInstallmentPaid: false,
      lastWinnerHouse: 'B-204',
    },
    {
      id: 'chitty-2',
      name: 'Festival Savings Chitty',
      malayalamName: 'ഉത്സവ സമ്പാദ്യ ചിട്ടി',
      totalPool: 50000,
      monthlyInstallment: 2500,
      currentMonth: 6,
      totalMonths: 20,
      nextDrawDate: '2026-12-28',
      myInstallmentPaid: true,
      lastWinnerHouse: 'A-108',
    },
  ],
  fees: [
    {
      id: 'fee-dec-2026',
      title: 'December Maintenance & Security Fee',
      malayalamTitle: 'ഡിസംബർ മാസത്തെ മെയിന്റനൻസ് ഫീസ്',
      amount: 750,
      dueDate: '2026-12-15',
      status: 'Pending',
    },
    {
      id: 'fee-nov-2026',
      title: 'November Maintenance & Security Fee',
      malayalamTitle: 'നവംബർ മാസത്തെ മെയിന്റനൻസ് ഫീസ്',
      amount: 750,
      dueDate: '2026-11-15',
      status: 'Paid',
      paidAt: '2026-11-10',
    },
  ],
  events: [
    {
      id: 'evt-1',
      title: 'Year-End Community Get-Together',
      malayalamTitle: 'വർഷാന്ത്യ കുടുംബ സംഗമം',
      date: '2026-12-27 • 6:00 PM',
      venue: 'Alumavu Courtyard',
      rsvpCount: 42,
      userAttending: true,
    },
    {
      id: 'evt-2',
      title: 'Waste Segregation Workshop',
      malayalamTitle: 'മാലിന്യ സംസ്കരണ ബോധവൽക്കരണം',
      date: '2027-01-03 • 10:00 AM',
      venue: 'Community Hall',
      rsvpCount: 19,
      userAttending: false,
    },
  ],
  ledger: [
    {
      id: 'led-1',
      date: '2026-12-09',
      description: 'Monthly Maintenance Collections (38 Houses)',
      category: 'Maintenance',
      type: 'income',
      amount: 28500,
      reference: 'REC-2026-120',
    },
    {
      id: 'led-2',
      date: '2026-12-08',
      description: 'Security Guard Agency Payment',
      category: 'Utilities',
      type: 'expense',
      amount: 14000,
      reference: 'VCH-2026-084',
    },
    {
      id: 'led-3',
      date: '2026-12-06',
      description: 'Common Area & Gate LED Lighting',
      category: 'Repairs',
      type: 'expense',
      amount: 4200,
      reference: 'VCH-2026-083',
    },
    {
      id: 'led-4',
      date: '2026-12-05',
      description: 'Welfare Chitty #1 Pool Contributions',
      category: 'Chitty',
      type: 'income',
      amount: 95000,
      reference: 'CHT-2026-009',
    },
    {
      id: 'led-5',
      date: '2026-12-02',
      description: 'Garden & Courtyard Maintenance',
      category: 'Maintenance',
      type: 'expense',
      amount: 2800,
      reference: 'VCH-2026-081',
    },
  ],
};

async function loadDemoState(): Promise<DemoStoreState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.DEMO_STATE);
    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEYS.DEMO_STATE, JSON.stringify(DEFAULT_DEMO_STATE));
      return DEFAULT_DEMO_STATE;
    }
    return JSON.parse(raw) as DemoStoreState;
  } catch {
    return DEFAULT_DEMO_STATE;
  }
}

async function saveDemoState(state: DemoStoreState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.DEMO_STATE, JSON.stringify(state));
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL_NOT_CONFIGURED');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function isRemoteApiConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

export async function getStoredSession(): Promise<AuthSession | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export async function loginResident(houseNumber: string, pin: string): Promise<AuthSession> {
  const normalizedHouse = houseNumber.trim().toUpperCase();
  const normalizedPin = pin.trim();

  if (!normalizedHouse || normalizedPin.length < 4) {
    throw new Error('Please enter your house number and 4-digit PIN.');
  }

  try {
    const session = await requestJson<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ houseNumber: normalizedHouse, pin: normalizedPin }),
    });
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    return session;
  } catch {
    // Offline / Demo Mode fallback when EXPO_PUBLIC_API_URL is unset or unreachable
    const demoState = await loadDemoState();
    const demoResident: ResidentProfile = {
      ...demoState.resident,
      houseNumber: normalizedHouse,
    };
    const demoSession: AuthSession = {
      token: 'offline-demo-token',
      resident: demoResident,
      demoMode: true,
    };
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(demoSession));
    return demoSession;
  }
}

export async function logoutResident(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
}

export async function getDashboardSummary(residentId: string): Promise<DashboardSummary> {
  try {
    return await requestJson<DashboardSummary>(`/api/dashboard?residentId=${encodeURIComponent(residentId)}`);
  } catch {
    const state = await loadDemoState();
    const pendingDues = state.fees
      .filter((fee) => fee.status === 'Pending')
      .reduce((sum, fee) => sum + fee.amount, 0);
    const totalIncome = state.ledger
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0);
    const totalExpense = state.ledger
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      associationBalance: 142500 + (totalIncome - totalExpense),
      monthlyCollectionRate: 92,
      pendingDues,
      activeChittyCount: state.chitties.length,
      upcomingEventCount: state.events.length,
      announcements: state.announcements,
      demoMode: true,
    };
  }
}

export async function getChittyGroups(residentId: string): Promise<{ groups: ChittyGroup[]; demoMode: boolean }> {
  try {
    return await requestJson<{ groups: ChittyGroup[]; demoMode: boolean }>(
      `/api/chitties?residentId=${encodeURIComponent(residentId)}`
    );
  } catch {
    const state = await loadDemoState();
    return { groups: state.chitties, demoMode: true };
  }
}

export async function payChittyInstallment(
  chittyId: string,
  residentId: string,
  amount: number
): Promise<{ groups: ChittyGroup[]; demoMode: boolean }> {
  try {
    return await requestJson<{ groups: ChittyGroup[]; demoMode: boolean }>('/api/chitties/pay', {
      method: 'POST',
      body: JSON.stringify({ chittyId, residentId, amount }),
    });
  } catch {
    const state = await loadDemoState();
    const updatedChitties = state.chitties.map((chitty) =>
      chitty.id === chittyId ? { ...chitty, myInstallmentPaid: true } : chitty
    );
    const target = state.chitties.find((c) => c.id === chittyId);
    const newLedgerEntry: LedgerEntry = {
      id: `led-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      description: `${target?.name ?? 'Chitty'} Installment (${state.resident.houseNumber})`,
      category: 'Chitty',
      type: 'income',
      amount,
      reference: `DEMO-CHT-${Math.floor(100 + Math.random() * 900)}`,
    };
    const nextState: DemoStoreState = {
      ...state,
      chitties: updatedChitties,
      ledger: [newLedgerEntry, ...state.ledger],
    };
    await saveDemoState(nextState);
    return { groups: updatedChitties, demoMode: true };
  }
}

export async function getFeesAndEvents(residentId: string): Promise<FeesAndEventsPayload> {
  try {
    return await requestJson<FeesAndEventsPayload>(
      `/api/fees-events?residentId=${encodeURIComponent(residentId)}`
    );
  } catch {
    const state = await loadDemoState();
    return {
      fees: state.fees,
      events: state.events,
      demoMode: true,
    };
  }
}

export async function payAssociationFee(
  feeId: string,
  residentId: string
): Promise<FeesAndEventsPayload> {
  try {
    return await requestJson<FeesAndEventsPayload>('/api/fees/pay', {
      method: 'POST',
      body: JSON.stringify({ feeId, residentId }),
    });
  } catch {
    const state = await loadDemoState();
    const targetFee = state.fees.find((f) => f.id === feeId);
    const updatedFees: AssociationFee[] = state.fees.map((fee) =>
      fee.id === feeId
        ? { ...fee, status: 'Paid', paidAt: new Date().toISOString().slice(0, 10) }
        : fee
    );
    const newLedgerEntry: LedgerEntry | null = targetFee
      ? {
          id: `led-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          description: `${targetFee.title} (${state.resident.houseNumber})`,
          category: 'Maintenance',
          type: 'income',
          amount: targetFee.amount,
          reference: `DEMO-FEE-${Math.floor(100 + Math.random() * 900)}`,
        }
      : null;

    const nextState: DemoStoreState = {
      ...state,
      fees: updatedFees,
      ledger: newLedgerEntry ? [newLedgerEntry, ...state.ledger] : state.ledger,
    };
    await saveDemoState(nextState);
    return { fees: updatedFees, events: state.events, demoMode: true };
  }
}

export async function toggleEventRsvp(
  eventId: string,
  residentId: string
): Promise<FeesAndEventsPayload> {
  try {
    return await requestJson<FeesAndEventsPayload>('/api/events/rsvp', {
      method: 'POST',
      body: JSON.stringify({ eventId, residentId }),
    });
  } catch {
    const state = await loadDemoState();
    const updatedEvents: CommunityEvent[] = state.events.map((event) => {
      if (event.id !== eventId) return event;
      const attending = !event.userAttending;
      return {
        ...event,
        userAttending: attending,
        rsvpCount: attending ? event.rsvpCount + 1 : Math.max(0, event.rsvpCount - 1),
      };
    });
    const nextState: DemoStoreState = { ...state, events: updatedEvents };
    await saveDemoState(nextState);
    return { fees: state.fees, events: updatedEvents, demoMode: true };
  }
}

export async function getTransparencyLedger(): Promise<LedgerPayload> {
  try {
    return await requestJson<LedgerPayload>('/api/ledger');
  } catch {
    const state = await loadDemoState();
    const totalIncome = state.ledger
      .filter((e) => e.type === 'income')
      .reduce((sum, e) => sum + e.amount, 0);
    const totalExpense = state.ledger
      .filter((e) => e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);
    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      entries: state.ledger,
      demoMode: true,
    };
  }
}

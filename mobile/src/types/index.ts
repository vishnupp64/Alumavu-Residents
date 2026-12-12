export type ScreenName =
  | 'Dashboard'
  | 'Chitty'
  | 'FeesAndEvents'
  | 'TransparencyLedger';

export interface ResidentProfile {
  id: string;
  houseNumber: string;
  name: string;
  malayalamName?: string;
  phone: string;
  role: 'resident' | 'treasurer' | 'secretary';
  pendingDues: number;
  activeChittyCount: number;
}

export interface AuthSession {
  token: string;
  resident: ResidentProfile;
  demoMode: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  malayalamTitle: string;
  date: string;
  category: 'Notice' | 'Meeting' | 'Maintenance';
}

export interface DashboardSummary {
  associationBalance: number;
  monthlyCollectionRate: number;
  pendingDues: number;
  activeChittyCount: number;
  upcomingEventCount: number;
  announcements: Announcement[];
  demoMode: boolean;
}

export interface ChittyGroup {
  id: string;
  name: string;
  malayalamName: string;
  totalPool: number;
  monthlyInstallment: number;
  currentMonth: number;
  totalMonths: number;
  nextDrawDate: string;
  myInstallmentPaid: boolean;
  lastWinnerHouse?: string;
}

export interface AssociationFee {
  id: string;
  title: string;
  malayalamTitle: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending';
  paidAt?: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  malayalamTitle: string;
  date: string;
  venue: string;
  rsvpCount: number;
  userAttending: boolean;
}

export interface FeesAndEventsPayload {
  fees: AssociationFee[];
  events: CommunityEvent[];
  demoMode: boolean;
}

export interface LedgerEntry {
  id: string;
  date: string;
  description: string;
  category: 'Maintenance' | 'Chitty' | 'Utilities' | 'Events' | 'Repairs';
  type: 'income' | 'expense';
  amount: number;
  reference: string;
}

export interface LedgerPayload {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  entries: LedgerEntry[];
  demoMode: boolean;
}

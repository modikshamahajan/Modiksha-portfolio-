export type ServiceCategory = 'Consultation' | 'Dental' | 'Diagnostics' | 'Wellness';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled by Patient'
  | 'Cancelled by Clinic'
  | 'No-Show';

export const NON_BLOCKING_STATUSES: ReadonlyArray<BookingStatus> = [
  'Cancelled by Patient',
  'Cancelled by Clinic',
  'No-Show',
];

export type ActiveView = 'booking' | 'dashboard' | 'services';

export interface Doctor {
  id: string;
  name: string;
  role: string;
  department: ServiceCategory;
  experience: string;
  avatarUrl: string;
}

export interface ClinicService {
  id: string;
  name: string;
  category: ServiceCategory;
  doctorId: string;
  durationMinutes: number;
  price: number;
  description: string;
  active: boolean;
}

export interface BookingHistoryEntry {
  id: string;
  action: string;
  timestamp: string; // ISO UTC string
  note?: string;
}

export type BookingSource = 'Online' | 'Walk-In';

export interface Booking {
  id: string;
  reference: string;
  source?: BookingSource;
  tokenNumber?: string; // Queue token for walk-in patients, e.g. "W-01"
  serviceId: string;
  doctorId: string;
  date: string; // Strict ISO date YYYY-MM-DD (clinic local date)
  timeSlot: string; // Strict 24h HH:mm in clinic timezone
  durationMinutes: number; // Snapshot of service duration at booking time
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string;
  status: BookingStatus;
  statusReason?: string;
  fee: number;
  createdAt: string; // ISO UTC timestamp
  updatedAt: string; // ISO UTC timestamp
  history: BookingHistoryEntry[];
}

export interface BlockedDay {
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface ClinicState {
  services: ClinicService[];
  bookings: Booking[];
  blockedDays: BlockedDay[];
}

export interface SlotConflict {
  conflictingBooking?: Booking;
  kind: 'exact' | 'overlap' | 'past';
  reason: string;
}

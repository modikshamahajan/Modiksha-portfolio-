import { BlockedDay, Booking, ClinicService, ClinicState, Doctor } from '../types/clinic';
import { addDays, getTodayKey, isWeekend } from '../utils/dateUtils';

export const CLINIC_HERO_IMAGE = '/src/assets/images/clinic_hero_interior_1798717317791.jpg';

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-anjali-rao',
    name: 'Dr. Anjali Rao',
    role: 'General Physician',
    department: 'Consultation',
    experience: '12 yrs experience',
    avatarUrl: '/src/assets/images/doctor_ananya_mehta_1798717317370.jpg',
  },
  {
    id: 'dr-rahul-sharma',
    name: 'Dr. Rahul Sharma',
    role: 'Dental Specialist',
    department: 'Dental',
    experience: '9 yrs experience',
    avatarUrl: '/src/assets/images/doctor_rohan_kapoor_1798717318758.jpg',
  },
  {
    id: 'dr-mei-lin',
    name: 'Dr. Mei Lin',
    role: 'Diagnostics Lead',
    department: 'Diagnostics',
    experience: '14 yrs experience',
    avatarUrl: '/src/assets/images/doctor_elena_park_1798717317025.jpg',
  },
];

export const INITIAL_SERVICES: ClinicService[] = [
  {
    id: 'svc-general-consult',
    name: 'General Consultation',
    category: 'Consultation',
    doctorId: 'dr-anjali-rao',
    durationMinutes: 30,
    price: 85,
    description:
      'Comprehensive primary care visit covering symptoms, vitals review, prescriptions, and personalized follow-up guidance.',
    active: true,
  },
  {
    id: 'svc-preventive-check',
    name: 'Annual Wellness Check',
    category: 'Wellness',
    doctorId: 'dr-anjali-rao',
    durationMinutes: 45,
    price: 130,
    description:
      'Preventive health screening reviewing sleep, nutrition, blood pressure, metabolic risk markers, and lifestyle goals.',
    active: true,
  },
  {
    id: 'svc-dental-cleaning',
    name: 'Routine Dental Scaling & Checkup',
    category: 'Dental',
    doctorId: 'dr-rahul-sharma',
    durationMinutes: 45,
    price: 110,
    description:
      'Ultrasonic plaque removal, gentle polishing, gum health charting, and oral examination with digital imaging if needed.',
    active: true,
  },
  {
    id: 'svc-dental-consult',
    name: 'Restorative & Alignment Consult',
    category: 'Dental',
    doctorId: 'dr-rahul-sharma',
    durationMinutes: 30,
    price: 75,
    description:
      'Focused evaluation for tooth sensitivity, crowns, whitening options, or clear aligner treatment planning.',
    active: true,
  },
  {
    id: 'svc-blood-panel',
    name: 'Complete Blood & Lipid Panel',
    category: 'Diagnostics',
    doctorId: 'dr-mei-lin',
    durationMinutes: 20,
    price: 95,
    description:
      'Fast morning lab draw covering CBC, cholesterol, HbA1c, thyroid TSH, and vitamin D with same-week physician review.',
    active: true,
  },
  {
    id: 'svc-ecg-screening',
    name: 'ECG & Cardiac Risk Screen',
    category: 'Diagnostics',
    doctorId: 'dr-mei-lin',
    durationMinutes: 35,
    price: 145,
    description:
      '12-lead resting electrocardiogram paired with blood pressure profiling and a structured diagnostic summary.',
    active: true,
  },
];

function nextOpenDay(base: string, offset: number): string {
  let candidate = addDays(base, offset);
  while (isWeekend(candidate)) {
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

function isoHoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export function createInitialClinicState(): ClinicState {
  const today = getTodayKey();
  const day1 = nextOpenDay(today, 1);
  const day2 = nextOpenDay(today, 2);
  const blockedDate = nextOpenDay(today, 5);

  const bookings: Booking[] = [
    {
      id: 'bk-1001',
      reference: 'CS-4K8M',
      serviceId: 'svc-general-consult',
      doctorId: 'dr-anjali-rao',
      date: today,
      timeSlot: '09:30',
      durationMinutes: 30,
      patientName: 'Maya Deshmukh',
      patientEmail: 'maya.d@example.com',
      patientPhone: '+1 (415) 555-0142',
      notes: 'Follow-up on seasonal sinus medication.',
      status: 'Completed',
      fee: 85,
      createdAt: isoHoursAgo(26),
      updatedAt: isoHoursAgo(1),
      history: [
        { id: 'h-1001-1', action: 'Created', timestamp: isoHoursAgo(26), note: 'Booked via online portal' },
        { id: 'h-1001-2', action: 'Confirmed', timestamp: isoHoursAgo(24), note: 'Approved by front desk' },
        { id: 'h-1001-3', action: 'Completed', timestamp: isoHoursAgo(1), note: 'Visit summary finalized' },
      ],
    },
    {
      id: 'bk-1002',
      reference: 'CS-7N2P',
      serviceId: 'svc-dental-cleaning',
      doctorId: 'dr-rahul-sharma',
      date: today,
      timeSlot: '10:30',
      durationMinutes: 45,
      patientName: 'Daniel Brooks',
      patientEmail: 'd.brooks@example.com',
      patientPhone: '+1 (415) 555-0188',
      notes: 'First visit, mild sensitivity on upper left molar.',
      status: 'Confirmed',
      fee: 110,
      createdAt: isoHoursAgo(20),
      updatedAt: isoHoursAgo(18),
      history: [
        { id: 'h-1002-1', action: 'Created', timestamp: isoHoursAgo(20), note: 'Booked via online portal' },
        { id: 'h-1002-2', action: 'Confirmed', timestamp: isoHoursAgo(18), note: 'SMS reminder scheduled' },
      ],
    },
    {
      id: 'bk-1003',
      reference: 'CS-9Q5R',
      serviceId: 'svc-blood-panel',
      doctorId: 'dr-mei-lin',
      date: today,
      timeSlot: '11:00',
      durationMinutes: 20,
      patientName: 'Priya Nair',
      patientEmail: 'priya.nair@example.com',
      patientPhone: '+1 (415) 555-0163',
      notes: 'Fasting since 10 PM last night.',
      status: 'Pending',
      fee: 95,
      createdAt: isoHoursAgo(6),
      updatedAt: isoHoursAgo(6),
      history: [
        { id: 'h-1003-1', action: 'Created', timestamp: isoHoursAgo(6), note: 'Awaiting front-desk approval' },
      ],
    },
    {
      id: 'bk-1004',
      reference: 'CS-2W6T',
      serviceId: 'svc-preventive-check',
      doctorId: 'dr-anjali-rao',
      date: today,
      timeSlot: '14:00',
      durationMinutes: 45,
      patientName: 'Lucas Fernandez',
      patientEmail: 'lucas.f@example.com',
      patientPhone: '+1 (415) 555-0194',
      notes: 'Annual employer wellness form signature needed.',
      status: 'Pending',
      fee: 130,
      createdAt: isoHoursAgo(4),
      updatedAt: isoHoursAgo(4),
      history: [
        { id: 'h-1004-1', action: 'Created', timestamp: isoHoursAgo(4), note: 'Awaiting front-desk approval' },
      ],
    },
    {
      id: 'bk-1005',
      reference: 'CS-5B9X',
      serviceId: 'svc-ecg-screening',
      doctorId: 'dr-mei-lin',
      date: today,
      timeSlot: '15:30',
      durationMinutes: 35,
      patientName: 'Hannah Kim',
      patientEmail: 'hannah.kim@example.com',
      patientPhone: '+1 (415) 555-0117',
      notes: 'Pre-marathon cardiac clearance.',
      status: 'Confirmed',
      fee: 145,
      createdAt: isoHoursAgo(30),
      updatedAt: isoHoursAgo(22),
      history: [
        { id: 'h-1005-1', action: 'Created', timestamp: isoHoursAgo(30), note: 'Booked via online portal' },
        { id: 'h-1005-2', action: 'Confirmed', timestamp: isoHoursAgo(22) },
      ],
    },
    {
      id: 'bk-1006',
      reference: 'CS-8M3V',
      serviceId: 'svc-dental-consult',
      doctorId: 'dr-rahul-sharma',
      date: day1,
      timeSlot: '10:00',
      durationMinutes: 30,
      patientName: 'Owen Patterson',
      patientEmail: 'owen.p@example.com',
      patientPhone: '+1 (415) 555-0129',
      notes: 'Interested in clear aligner estimate.',
      status: 'Confirmed',
      fee: 75,
      createdAt: isoHoursAgo(16),
      updatedAt: isoHoursAgo(12),
      history: [
        { id: 'h-1006-1', action: 'Created', timestamp: isoHoursAgo(16) },
        { id: 'h-1006-2', action: 'Rescheduled', timestamp: isoHoursAgo(14), note: 'Moved from 09:00 to 10:00' },
        { id: 'h-1006-3', action: 'Confirmed', timestamp: isoHoursAgo(12) },
      ],
    },
    {
      id: 'bk-1007',
      reference: 'CS-3J7C',
      serviceId: 'svc-general-consult',
      doctorId: 'dr-anjali-rao',
      date: day1,
      timeSlot: '13:30',
      durationMinutes: 30,
      patientName: 'Sofia Alvarez',
      patientEmail: 'sofia.alvarez@example.com',
      patientPhone: '+1 (415) 555-0175',
      notes: 'Persistent tension headaches over the last week.',
      status: 'No-Show',
      statusReason: 'Did not arrive within 15-minute grace window.',
      fee: 85,
      createdAt: isoHoursAgo(48),
      updatedAt: isoHoursAgo(3),
      history: [
        { id: 'h-1007-1', action: 'Created', timestamp: isoHoursAgo(48) },
        { id: 'h-1007-2', action: 'Confirmed', timestamp: isoHoursAgo(40) },
        {
          id: 'h-1007-3',
          action: 'No-Show',
          timestamp: isoHoursAgo(3),
          note: 'Did not arrive within 15-minute grace window.',
        },
      ],
    },
    {
      id: 'bk-1009',
      reference: 'CS-9W1K',
      source: 'Walk-In',
      tokenNumber: 'W-01',
      serviceId: 'svc-general-consult',
      doctorId: 'dr-anjali-rao',
      date: today,
      timeSlot: '11:30',
      durationMinutes: 30,
      patientName: 'Riya Kulkarni',
      patientEmail: '',
      patientPhone: '+1 (415) 555-0136',
      notes: 'Walk-in checkup for persistent sore throat.',
      status: 'Confirmed',
      fee: 85,
      createdAt: isoHoursAgo(2),
      updatedAt: isoHoursAgo(2),
      history: [
        {
          id: 'h-1009-1',
          action: 'Walk-In Registered',
          timestamp: isoHoursAgo(2),
          note: 'Token W-01 assigned · Checked in at front desk',
        },
      ],
    },
    {
      id: 'bk-1008',
      reference: 'CS-6D4L',
      source: 'Online',
      serviceId: 'svc-dental-cleaning',
      doctorId: 'dr-rahul-sharma',
      date: day2,
      timeSlot: '11:30',
      durationMinutes: 45,
      patientName: 'Ethan Wallace',
      patientEmail: 'ethan.w@example.com',
      patientPhone: '+1 (415) 555-0150',
      notes: 'Follow-up dental scaling.',
      status: 'Cancelled by Patient',
      statusReason: 'Work travel schedule conflict.',
      fee: 110,
      createdAt: isoHoursAgo(36),
      updatedAt: isoHoursAgo(10),
      history: [
        { id: 'h-1008-1', action: 'Created', timestamp: isoHoursAgo(36) },
        { id: 'h-1008-2', action: 'Confirmed', timestamp: isoHoursAgo(32) },
        {
          id: 'h-1008-3',
          action: 'Cancelled by Patient',
          timestamp: isoHoursAgo(10),
          note: 'Work travel schedule conflict.',
        },
      ],
    },
  ];

  const blockedDays: BlockedDay[] = [
    {
      date: blockedDate,
      reason: 'Staff clinical training day',
    },
  ];

  return {
    services: INITIAL_SERVICES,
    bookings,
    blockedDays,
  };
}

export const STORAGE_KEY = 'careslot_clinic_state_v2';

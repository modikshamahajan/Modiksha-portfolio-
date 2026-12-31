import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DOCTORS, STORAGE_KEY, createInitialClinicState } from '../data/seedData';
import {
  BlockedDay,
  Booking,
  BookingStatus,
  ClinicService,
  ClinicState,
  Doctor,
  NON_BLOCKING_STATUSES,
  SlotConflict,
} from '../types/clinic';
import {
  TURNAROUND_BUFFER_MINUTES,
  doIntervalsOverlap,
  formatTime12h,
  generateReference,
  getEndTimeLabel,
  getTodayKey,
  isSlotInPast,
  timeToMinutes,
} from '../utils/dateUtils';

interface CreateBookingInput {
  serviceId: string;
  date: string;
  timeSlot: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string;
}

interface CreateWalkInInput {
  serviceId: string;
  timeSlot: string; // Either a standard slot HH:mm or immediate check-in HH:mm
  mode: 'slot' | 'express';
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  notes?: string;
}

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface ClinicContextValue {
  now: Date;
  services: ClinicService[];
  doctors: Doctor[];
  bookings: Booking[];
  blockedDays: BlockedDay[];
  simulateWriteFailure: boolean;
  setSimulateWriteFailure: (val: boolean) => void;
  pendingBookingIds: ReadonlySet<string>;
  getDoctorById: (id: string) => Doctor | undefined;
  getServiceById: (id: string) => ClinicService | undefined;
  getBlockedDay: (dateKey: string) => BlockedDay | undefined;
  findSlotConflict: (
    doctorId: string,
    date: string,
    timeSlot: string,
    durationMinutes: number,
    excludeBookingId?: string,
    sourceBookings?: Booking[]
  ) => SlotConflict | null;
  isSlotBooked: (
    doctorId: string,
    date: string,
    timeSlot: string,
    durationMinutes?: number,
    excludeBookingId?: string
  ) => boolean;
  getNextWalkInToken: (date?: string) => string;
  createBooking: (input: CreateBookingInput) => ActionResult<Booking>;
  createWalkIn: (input: CreateWalkInInput) => ActionResult<Booking>;
  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus,
    reason?: string
  ) => Promise<ActionResult>;
  rescheduleBooking: (
    bookingId: string,
    date: string,
    timeSlot: string,
    reason?: string
  ) => Promise<ActionResult>;
  toggleServiceActive: (serviceId: string) => void;
  saveService: (service: Omit<ClinicService, 'id'> & { id?: string }) => void;
  addBlockedDay: (date: string, reason: string) => void;
  removeBlockedDay: (date: string) => void;
  resetDemoData: () => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

function isValidClinicState(value: unknown): value is ClinicState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as ClinicState;
  return (
    Array.isArray(candidate.services) &&
    Array.isArray(candidate.bookings) &&
    Array.isArray(candidate.blockedDays)
  );
}

function readStorageSnapshot(): ClinicState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialClinicState();
    const parsed: unknown = JSON.parse(raw);
    return isValidClinicState(parsed) ? parsed : createInitialClinicState();
  } catch {
    return createInitialClinicState();
  }
}

function writeStorageSnapshot(next: ClinicState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

function makeHistoryId(): string {
  return `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ClinicProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ClinicState>(() => readStorageSnapshot());
  const [now, setNow] = useState<Date>(() => new Date());
  const [simulateWriteFailure, setSimulateWriteFailure] = useState(false);
  const [pendingBookingIds, setPendingBookingIds] = useState<Set<string>>(new Set());

  const stateRef = useRef<ClinicState>(state);
  const simulateFailRef = useRef(simulateWriteFailure);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    simulateFailRef.current = simulateWriteFailure;
  }, [simulateWriteFailure]);

  // Refresh current local clock every 30s so elapsed slots flip to "Passed" automatically
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Persist changes to localStorage on normal updates
  useEffect(() => {
    writeStorageSnapshot(state);
  }, [state]);

  // Cross-tab synchronization so two open browser tabs stay in lockstep
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (isValidClinicState(parsed)) {
          setState(parsed);
        }
      } catch {
        // Ignore malformed external updates
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const markPending = useCallback((id: string, active: boolean) => {
    setPendingBookingIds((prev) => {
      const next = new Set(prev);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const getDoctorById = useCallback((id: string) => DOCTORS.find((doc) => doc.id === id), []);

  const getServiceById = useCallback(
    (id: string) => state.services.find((svc) => svc.id === id),
    [state.services]
  );

  const getBlockedDay = useCallback(
    (dateKey: string) => state.blockedDays.find((day) => day.date === dateKey),
    [state.blockedDays]
  );

  const findSlotConflict = useCallback(
    (
      doctorId: string,
      date: string,
      timeSlot: string,
      durationMinutes: number,
      excludeBookingId?: string,
      sourceBookings?: Booking[]
    ): SlotConflict | null => {
      // Check against current local date & time first
      if (isSlotInPast(date, timeSlot, new Date())) {
        return {
          kind: 'past',
          reason: `This time (${formatTime12h(timeSlot)}) has already passed.`,
        };
      }

      const list = sourceBookings ?? state.bookings;
      const requestedStart = timeToMinutes(timeSlot);

      for (const bk of list) {
        if (bk.id === excludeBookingId) continue;
        if (NON_BLOCKING_STATUSES.includes(bk.status)) continue;
        if (bk.doctorId !== doctorId || bk.date !== date) continue;

        if (bk.timeSlot === timeSlot) {
          return {
            conflictingBooking: bk,
            kind: 'exact',
            reason: `Already booked (${formatTime12h(bk.timeSlot)}–${getEndTimeLabel(bk.timeSlot, bk.durationMinutes)}).`,
          };
        }

        const existingStart = timeToMinutes(bk.timeSlot);
        if (
          doIntervalsOverlap(
            requestedStart,
            durationMinutes,
            existingStart,
            bk.durationMinutes,
            TURNAROUND_BUFFER_MINUTES
          )
        ) {
          return {
            conflictingBooking: bk,
            kind: 'overlap',
            reason: `Overlaps ${formatTime12h(bk.timeSlot)} visit + ${TURNAROUND_BUFFER_MINUTES}-min buffer.`,
          };
        }
      }

      return null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.bookings, now]
  );

  const isSlotBooked = useCallback(
    (
      doctorId: string,
      date: string,
      timeSlot: string,
      durationMinutes = 30,
      excludeBookingId?: string
    ) => Boolean(findSlotConflict(doctorId, date, timeSlot, durationMinutes, excludeBookingId)),
    [findSlotConflict]
  );

  const createBooking = useCallback(
    (input: CreateBookingInput): ActionResult<Booking> => {
      if (isSlotInPast(input.date, input.timeSlot, new Date())) {
        setNow(new Date());
        return {
          ok: false,
          error: `The ${formatTime12h(input.timeSlot)} slot on ${input.date} has already passed. Please choose an upcoming time.`,
        };
      }

      // Re-read the latest snapshot directly from localStorage to block two-tab race conditions
      const latest = readStorageSnapshot();
      const service = latest.services.find((s) => s.id === input.serviceId);
      if (!service || !service.active) {
        return {
          ok: false,
          error: 'This service is no longer available. Please choose another service.',
        };
      }

      const blocked = latest.blockedDays.find((d) => d.date === input.date);
      if (blocked) {
        setState(latest);
        return {
          ok: false,
          error: `Clinic is closed on ${input.date} (${blocked.reason}). Please select another date.`,
        };
      }

      const conflict = findSlotConflict(
        service.doctorId,
        input.date,
        input.timeSlot,
        service.durationMinutes,
        undefined,
        latest.bookings
      );

      if (conflict) {
        setState(latest);
        return {
          ok: false,
          error:
            conflict.kind === 'past'
              ? conflict.reason
              : conflict.kind === 'exact'
                ? 'This time slot was just claimed in another tab or session. Please pick a different time.'
                : `Slot conflict: ${conflict.reason} Please choose another window.`,
        };
      }

      const nowIso = new Date().toISOString();
      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        reference: generateReference(),
        source: 'Online',
        serviceId: service.id,
        doctorId: service.doctorId,
        date: input.date,
        timeSlot: input.timeSlot,
        durationMinutes: service.durationMinutes,
        patientName: input.patientName.trim(),
        patientEmail: input.patientEmail.trim(),
        patientPhone: input.patientPhone.trim(),
        notes: input.notes.trim(),
        status: 'Pending',
        fee: service.price,
        createdAt: nowIso,
        updatedAt: nowIso,
        history: [
          {
            id: makeHistoryId(),
            action: 'Created',
            timestamp: nowIso,
            note: `Requested ${service.durationMinutes}-min visit via online portal`,
          },
        ],
      };

      const nextState: ClinicState = {
        ...latest,
        bookings: [newBooking, ...latest.bookings],
      };

      if (!writeStorageSnapshot(nextState)) {
        return {
          ok: false,
          error: 'Could not save booking due to browser storage limits.',
        };
      }

      setState(nextState);
      return { ok: true, data: newBooking };
    },
    [findSlotConflict]
  );

  const getNextWalkInToken = useCallback(
    (date: string = getTodayKey()) => {
      const existingWalkIns = state.bookings.filter(
        (b) => b.source === 'Walk-In' && b.date === date
      );
      let maxNum = 0;
      for (const bk of existingWalkIns) {
        const match = bk.tokenNumber?.match(/(\d+)$/);
        if (match) maxNum = Math.max(maxNum, Number(match[1]));
      }
      return `W-${String(maxNum + 1).padStart(2, '0')}`;
    },
    [state.bookings]
  );

  const createWalkIn = useCallback(
    (input: CreateWalkInInput): ActionResult<Booking> => {
      const latest = readStorageSnapshot();
      const service = latest.services.find((s) => s.id === input.serviceId);
      if (!service || !service.active) {
        return { ok: false, error: 'Selected service is not active.' };
      }

      const today = getTodayKey();
      const blocked = latest.blockedDays.find((d) => d.date === today);
      if (blocked) {
        return {
          ok: false,
          error: `Clinic is closed today (${blocked.reason}). Unblock today in Services & Hours to check in walk-ins.`,
        };
      }

      if (input.mode === 'slot') {
        const conflict = findSlotConflict(
          service.doctorId,
          today,
          input.timeSlot,
          service.durationMinutes,
          undefined,
          latest.bookings
        );
        if (conflict) {
          setState(latest);
          return {
            ok: false,
            error: `Selected slot is unavailable: ${conflict.reason}`,
          };
        }
      }

      // Compute next token strictly from latest storage snapshot
      let maxNum = 0;
      for (const bk of latest.bookings) {
        if (bk.source === 'Walk-In' && bk.date === today) {
          const match = bk.tokenNumber?.match(/(\d+)$/);
          if (match) maxNum = Math.max(maxNum, Number(match[1]));
        }
      }
      const tokenNumber = `W-${String(maxNum + 1).padStart(2, '0')}`;

      const nowIso = new Date().toISOString();
      const modeLabel =
        input.mode === 'express'
          ? 'Express walk-in queue check-in'
          : 'Assigned to open slot today';

      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        reference: generateReference(),
        source: 'Walk-In',
        tokenNumber,
        serviceId: service.id,
        doctorId: service.doctorId,
        date: today,
        timeSlot: input.timeSlot,
        durationMinutes: service.durationMinutes,
        patientName: input.patientName.trim(),
        patientEmail: (input.patientEmail ?? '').trim(),
        patientPhone: input.patientPhone.trim(),
        notes: (input.notes ?? '').trim(),
        status: 'Confirmed',
        fee: service.price,
        createdAt: nowIso,
        updatedAt: nowIso,
        history: [
          {
            id: makeHistoryId(),
            action: 'Walk-In Registered',
            timestamp: nowIso,
            note: `Token ${tokenNumber} assigned · ${modeLabel}`,
          },
        ],
      };

      const nextState: ClinicState = {
        ...latest,
        bookings: [newBooking, ...latest.bookings],
      };

      if (!writeStorageSnapshot(nextState)) {
        return {
          ok: false,
          error: 'Could not register walk-in due to browser storage limits.',
        };
      }

      setState(nextState);
      return { ok: true, data: newBooking };
    },
    [findSlotConflict]
  );

  const updateBookingStatus = useCallback(
    async (bookingId: string, status: BookingStatus, reason?: string): Promise<ActionResult> => {
      const previousState = stateRef.current;
      const target = previousState.bookings.find((bk) => bk.id === bookingId);
      if (!target) return { ok: false, error: 'Appointment not found.' };

      if (target.status === 'Completed') {
        return {
          ok: false,
          error: 'Completed appointments cannot be modified or cancelled.',
        };
      }
      if (NON_BLOCKING_STATUSES.includes(target.status)) {
        return {
          ok: false,
          error: 'Cancelled or no-show appointments are locked and cannot be modified.',
        };
      }

      const nowIso = new Date().toISOString();
      const cleanReason = reason?.trim() || undefined;

      // Apply optimistic update immediately
      const optimisticState: ClinicState = {
        ...previousState,
        bookings: previousState.bookings.map((bk) =>
          bk.id === bookingId
            ? {
                ...bk,
                status,
                statusReason: cleanReason ?? (NON_BLOCKING_STATUSES.includes(status) ? bk.statusReason : undefined),
                updatedAt: nowIso,
                history: [
                  ...bk.history,
                  {
                    id: makeHistoryId(),
                    action: status,
                    timestamp: nowIso,
                    note: cleanReason,
                  },
                ],
              }
            : bk
        ),
      };

      markPending(bookingId, true);
      setState(optimisticState);

      // Simulate short async persistence round-trip
      await new Promise((resolve) => window.setTimeout(resolve, 260));

      if (simulateFailRef.current || !writeStorageSnapshot(optimisticState)) {
        // Roll back to previous snapshot cleanly
        setState(previousState);
        writeStorageSnapshot(previousState);
        markPending(bookingId, false);
        return {
          ok: false,
          error: `Could not update ${target.patientName} to "${status}". Changes were rolled back.`,
        };
      }

      markPending(bookingId, false);
      return { ok: true };
    },
    [markPending]
  );

  const rescheduleBooking = useCallback(
    async (
      bookingId: string,
      date: string,
      timeSlot: string,
      reason?: string
    ): Promise<ActionResult> => {
      const previousState = stateRef.current;
      const latest = readStorageSnapshot();
      const target = latest.bookings.find((bk) => bk.id === bookingId);
      if (!target) return { ok: false, error: 'Appointment not found.' };

      if (target.status === 'Completed') {
        return {
          ok: false,
          error: 'Completed appointments cannot be rescheduled.',
        };
      }
      if (NON_BLOCKING_STATUSES.includes(target.status)) {
        return {
          ok: false,
          error: 'Cancelled or no-show appointments cannot be rescheduled.',
        };
      }

      const conflict = findSlotConflict(
        target.doctorId,
        date,
        timeSlot,
        target.durationMinutes,
        bookingId,
        latest.bookings
      );
      if (conflict) {
        setState(latest);
        return {
          ok: false,
          error:
            conflict.kind === 'past'
              ? conflict.reason
              : conflict.kind === 'exact'
                ? 'That slot is already occupied for this provider.'
                : `Slot conflict: ${conflict.reason}`,
        };
      }

      const nowIso = new Date().toISOString();
      const moveSummary = `Moved from ${target.date} ${formatTime12h(target.timeSlot)} to ${date} ${formatTime12h(timeSlot)}`;
      const note = reason?.trim() ? `${moveSummary} — ${reason.trim()}` : moveSummary;

      const optimisticState: ClinicState = {
        ...latest,
        bookings: latest.bookings.map((bk) =>
          bk.id === bookingId
            ? {
                ...bk,
                date,
                timeSlot,
                status: NON_BLOCKING_STATUSES.includes(bk.status) ? 'Pending' : bk.status,
                statusReason: undefined,
                updatedAt: nowIso,
                history: [
                  ...bk.history,
                  {
                    id: makeHistoryId(),
                    action: 'Rescheduled',
                    timestamp: nowIso,
                    note,
                  },
                ],
              }
            : bk
        ),
      };

      markPending(bookingId, true);
      setState(optimisticState);

      await new Promise((resolve) => window.setTimeout(resolve, 260));

      if (simulateFailRef.current || !writeStorageSnapshot(optimisticState)) {
        setState(previousState);
        writeStorageSnapshot(previousState);
        markPending(bookingId, false);
        return {
          ok: false,
          error: `Could not reschedule ${target.patientName}. Previous time was restored.`,
        };
      }

      markPending(bookingId, false);
      return { ok: true };
    },
    [findSlotConflict, markPending]
  );

  const toggleServiceActive = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((svc) => (svc.id === serviceId ? { ...svc, active: !svc.active } : svc)),
    }));
  }, []);

  const saveService = useCallback((input: Omit<ClinicService, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (input.id) {
        return {
          ...prev,
          services: prev.services.map((svc) =>
            svc.id === input.id ? { ...svc, ...input, id: input.id } : svc
          ),
        };
      }
      const created: ClinicService = {
        ...input,
        id: `svc-${Date.now()}`,
      };
      return {
        ...prev,
        services: [...prev.services, created],
      };
    });
  }, []);

  const addBlockedDay = useCallback((date: string, reason: string) => {
    const cleanReason = reason.trim() || 'Clinic closed';
    setState((prev) => {
      const filtered = prev.blockedDays.filter((d) => d.date !== date);
      const next = [...filtered, { date, reason: cleanReason }].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
      return { ...prev, blockedDays: next };
    });
  }, []);

  const removeBlockedDay = useCallback((date: string) => {
    setState((prev) => ({
      ...prev,
      blockedDays: prev.blockedDays.filter((d) => d.date !== date),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialClinicState();
    setState(fresh);
    writeStorageSnapshot(fresh);
  }, []);

  const value = useMemo<ClinicContextValue>(
    () => ({
      now,
      services: state.services,
      doctors: DOCTORS,
      bookings: state.bookings,
      blockedDays: state.blockedDays,
      simulateWriteFailure,
      setSimulateWriteFailure,
      pendingBookingIds,
      getDoctorById,
      getServiceById,
      getBlockedDay,
      findSlotConflict,
      isSlotBooked,
      getNextWalkInToken,
      createBooking,
      createWalkIn,
      updateBookingStatus,
      rescheduleBooking,
      toggleServiceActive,
      saveService,
      addBlockedDay,
      removeBlockedDay,
      resetDemoData,
    }),
    [
      now,
      state.services,
      state.bookings,
      state.blockedDays,
      simulateWriteFailure,
      pendingBookingIds,
      getDoctorById,
      getServiceById,
      getBlockedDay,
      findSlotConflict,
      isSlotBooked,
      getNextWalkInToken,
      createBooking,
      createWalkIn,
      updateBookingStatus,
      rescheduleBooking,
      toggleServiceActive,
      saveService,
      addBlockedDay,
      removeBlockedDay,
      resetDemoData,
    ]
  );

  return <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>;
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return ctx;
}

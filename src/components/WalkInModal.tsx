import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Booking } from '../types/clinic';
import {
  DAILY_TIME_SLOTS,
  formatCurrency,
  formatCurrentClock,
  formatReadableDate,
  formatTime12h,
  getTimezoneShortLabel,
  getTodayKey,
} from '../utils/dateUtils';
import { AccessibleModal } from './AccessibleModal';

interface WalkInModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (booking: Booking) => void;
}

function getRoundedCurrentSlot(now: Date): string {
  const totalMins = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 5) * 5;
  const clamped = Math.min(totalMins, 23 * 60 + 55);
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function WalkInModal({ open, onClose, onCreated }: WalkInModalProps) {
  const {
    now,
    services,
    getDoctorById,
    findSlotConflict,
    getNextWalkInToken,
    createWalkIn,
  } = useClinic();

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const todayKey = getTodayKey(now);
  const tzShort = getTimezoneShortLabel(now);
  const nextToken = getNextWalkInToken(todayKey);

  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? '');
  const [mode, setMode] = useState<'slot' | 'express'>('express');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const selectedService = useMemo(
    () => activeServices.find((s) => s.id === serviceId) ?? activeServices[0],
    [activeServices, serviceId]
  );
  const selectedDoctor = selectedService ? getDoctorById(selectedService.doctorId) : undefined;

  const openSlotsToday = useMemo(() => {
    if (!selectedService) return [];
    return DAILY_TIME_SLOTS.filter(
      (slot) =>
        !findSlotConflict(
          selectedService.doctorId,
          todayKey,
          slot,
          selectedService.durationMinutes
        )
    );
  }, [selectedService, todayKey, findSlotConflict]);

  useEffect(() => {
    if (!open) return;
    setError('');
    setPatientName('');
    setPatientPhone('');
    setPatientEmail('');
    setNotes('');
    const defaultSvcId = activeServices[0]?.id ?? '';
    setServiceId(defaultSvcId);
    // Default to next open slot today when available, otherwise express queue check-in
    const svc = activeServices.find((s) => s.id === defaultSvcId);
    if (svc) {
      const firstOpen = DAILY_TIME_SLOTS.find(
        (slot) => !findSlotConflict(svc.doctorId, todayKey, slot, svc.durationMinutes)
      );
      if (firstOpen) {
        setMode('slot');
        setSelectedSlot(firstOpen);
      } else {
        setMode('express');
        setSelectedSlot('');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep selected slot synchronized if doctor/service changes
  useEffect(() => {
    if (mode === 'slot') {
      if (openSlotsToday.length === 0) {
        setMode('express');
        setSelectedSlot('');
      } else if (!openSlotsToday.includes(selectedSlot as (typeof DAILY_TIME_SLOTS)[number])) {
        setSelectedSlot(openSlotsToday[0]);
      }
    }
  }, [mode, openSlotsToday, selectedSlot]);

  const expressTime = getRoundedCurrentSlot(now);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!selectedService) {
      setError('Select an active service for this walk-in visit.');
      return;
    }
    if (!patientName.trim() || patientName.trim().length < 2) {
      setError('Please enter the patient name.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(patientPhone.trim())) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (patientEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      setError('Enter a valid email address or leave it blank.');
      return;
    }
    if (mode === 'slot' && !selectedSlot) {
      setError('Choose an open slot today or switch to Express Queue.');
      return;
    }

    const result = createWalkIn({
      serviceId: selectedService.id,
      mode,
      timeSlot: mode === 'slot' ? selectedSlot : expressTime,
      patientName,
      patientPhone,
      patientEmail,
      notes,
    });

    if (!result.ok || !result.data) {
      setError(result.error ?? 'Could not check in walk-in patient.');
      return;
    }

    onCreated(result.data);
    onClose();
  };

  return (
    <AccessibleModal
      open={open}
      title="Register walk-in patient"
      subtitle={`Checks in immediately as Confirmed · Token ${nextToken} · ${formatReadableDate(todayKey)}`}
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      {activeServices.length === 0 ? (
        <p className="text-sm text-[#475569]">
          No active services are available. Activate a service in the Services tab first.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
            >
              {error}
            </p>
          )}

          <div>
            <label htmlFor="wiService" className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Service
            </label>
            <select
              id="wiService"
              value={selectedService?.id ?? ''}
              onChange={(e) => {
                setServiceId(e.target.value);
                setError('');
              }}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
            >
              {activeServices.map((svc) => {
                const doc = getDoctorById(svc.doctorId);
                return (
                  <option key={svc.id} value={svc.id}>
                    {svc.name} — {doc?.name ?? 'Specialist'} ({svc.durationMinutes} min ·{' '}
                    {formatCurrency(svc.price)})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Scheduling mode */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#0F172A]">Check-in assignment</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                aria-disabled={openSlotsToday.length === 0}
                onClick={() => {
                  if (openSlotsToday.length === 0) return;
                  setMode('slot');
                }}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                  openSlotsToday.length === 0
                    ? 'cursor-not-allowed border-[#E3E6F0] bg-[#F8FAFC] text-[#94A3B8]'
                    : mode === 'slot'
                      ? 'border-[#3730A3] bg-[#EEF2FF] text-[#0F172A]'
                      : 'border-[#E3E6F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="block font-semibold">Open Slot Today</span>
                <span className="mt-0.5 block text-[11px] opacity-80">
                  {openSlotsToday.length > 0
                    ? `${openSlotsToday.length} open slot${openSlotsToday.length === 1 ? '' : 's'} left`
                    : 'No standard slots left'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode('express')}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                  mode === 'express'
                    ? 'border-[#3730A3] bg-[#EEF2FF] text-[#0F172A]'
                    : 'border-[#E3E6F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="block font-semibold">Express Queue</span>
                <span className="mt-0.5 block font-mono text-[11px] tabular-nums opacity-80">
                  Now ({formatTime12h(expressTime)} {tzShort})
                </span>
              </button>
            </div>

            {mode === 'slot' && openSlotsToday.length > 0 && (
              <select
                aria-label="Choose open time slot today"
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#3730A3]"
              >
                {openSlotsToday.map((slot) => (
                  <option key={slot} value={slot}>
                    {formatTime12h(slot)} {tzShort}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Auto-filled quick verification strip */}
          <div className="grid grid-cols-3 gap-2 border-y border-[#EEF0F7] py-3 text-xs">
            <div>
              <span className="block text-[#64748B]">Token</span>
              <span className="font-mono font-semibold text-[#3730A3] tabular-nums">{nextToken}</span>
            </div>
            <div>
              <span className="block text-[#64748B]">Doctor</span>
              <span className="block truncate font-medium text-[#0F172A]">
                {selectedDoctor?.name ?? '—'}
              </span>
            </div>
            <div>
              <span className="block text-[#64748B]">Time ({tzShort})</span>
              <span className="font-mono font-medium text-[#0F172A] tabular-nums">
                {formatTime12h(mode === 'slot' && selectedSlot ? selectedSlot : expressTime)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="wiName" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Patient name
              </label>
              <input
                id="wiName"
                type="text"
                placeholder="e.g., Arjun Verma"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
              />
            </div>

            <div>
              <label htmlFor="wiPhone" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Phone number
              </label>
              <input
                id="wiPhone"
                type="tel"
                placeholder="+1 (415) 555-0192"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="wiEmail" className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Email <span className="font-normal text-[#64748B]">(optional for walk-ins)</span>
            </label>
            <input
              id="wiEmail"
              type="email"
              placeholder="patient@example.com"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
            />
          </div>

          <div>
            <label htmlFor="wiNotes" className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Chief complaint / triage note <span className="font-normal text-[#64748B]">(optional)</span>
            </label>
            <textarea
              id="wiNotes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Fever since morning, prefers quick consult"
              className="w-full resize-none rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
            />
          </div>

          <p className="text-[11px] text-[#64748B]">
            Checked in at {formatCurrentClock(now)} {tzShort} · Saved directly as Confirmed with queue
            token {nextToken}.
          </p>

          <div className="flex justify-end gap-2 border-t border-[#EEF0F7] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#312E81]"
            >
              Check In Walk-In
            </button>
          </div>
        </form>
      )}
    </AccessibleModal>
  );
}

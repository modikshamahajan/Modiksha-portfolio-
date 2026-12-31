import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { CLINIC_HERO_IMAGE } from '../data/seedData';
import { ActiveView, Booking, ServiceCategory } from '../types/clinic';
import {
  DAILY_TIME_SLOTS,
  TURNAROUND_BUFFER_MINUTES,
  addDays,
  formatAuditTimestamp,
  formatCurrency,
  formatCurrentClock,
  formatReadableDate,
  formatTime12h,
  getEndTimeLabel,
  getTimezoneDisplayLabel,
  getTimezoneShortLabel,
  getTodayKey,
  hasAnyFutureSlotToday,
  isWeekend,
} from '../utils/dateUtils';
import { AccessibleModal } from './AccessibleModal';
import { CalendarPicker } from './CalendarPicker';
import { WalkInModal } from './WalkInModal';

interface BookingFormValues {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string;
}

const bookingSchema: yup.ObjectSchema<BookingFormValues> = yup.object({
  patientName: yup
    .string()
    .trim()
    .required('Please enter your full name.')
    .min(2, 'Name must be at least 2 characters.'),
  patientEmail: yup
    .string()
    .trim()
    .required('Please enter your email address.')
    .email('Enter a valid email address.'),
  patientPhone: yup
    .string()
    .trim()
    .required('Please enter a phone number.')
    .matches(/^[+\d\s()-]{7,20}$/, 'Enter a valid phone number.'),
  notes: yup.string().max(300, 'Notes must be 300 characters or fewer.').default(''),
});

const CATEGORY_OPTIONS: ('All' | ServiceCategory)[] = [
  'All',
  'Consultation',
  'Dental',
  'Diagnostics',
  'Wellness',
];

interface CustomerBookingViewProps {
  onNavigate: (view: ActiveView) => void;
  focusTrigger: number;
}

export function CustomerBookingView({ onNavigate, focusTrigger }: CustomerBookingViewProps) {
  const {
    now,
    services,
    blockedDays,
    getDoctorById,
    getBlockedDay,
    findSlotConflict,
    createBooking,
  } = useClinic();

  const tzShort = getTimezoneShortLabel(now);
  const tzDisplay = getTimezoneDisplayLabel(now);
  const todayKey = getTodayKey(now);

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>('All');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    activeServices[0]?.id ?? ''
  );

  const findNextOpenDate = (start: string, skipTodayIfElapsed = false) => {
    let candidate = start;
    if (skipTodayIfElapsed && candidate === getTodayKey() && !hasAnyFutureSlotToday()) {
      candidate = addDays(candidate, 1);
    }
    for (let i = 0; i < 60; i++) {
      if (!isWeekend(candidate) && !getBlockedDay(candidate)) return candidate;
      candidate = addDays(candidate, 1);
    }
    return start;
  };

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    findNextOpenDate(getTodayKey(), true)
  );
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [slotError, setSlotError] = useState<string>('');
  const [submitError, setSubmitError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);

  const bookingSectionRef = useRef<HTMLElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: yupResolver(bookingSchema),
    defaultValues: {
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (focusTrigger > 0) {
      bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusTrigger]);

  useEffect(() => {
    if (!activeServices.some((s) => s.id === selectedServiceId)) {
      setSelectedServiceId(activeServices[0]?.id ?? '');
      setSelectedSlot('');
    }
  }, [activeServices, selectedServiceId]);

  useEffect(() => {
    if (getBlockedDay(selectedDate) || isWeekend(selectedDate)) {
      setSelectedDate(findNextOpenDate(selectedDate));
      setSelectedSlot('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockedDays]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'All') return activeServices;
    return activeServices.filter((s) => s.category === selectedCategory);
  }, [activeServices, selectedCategory]);

  const selectedService = useMemo(
    () => activeServices.find((s) => s.id === selectedServiceId) ?? filteredServices[0],
    [activeServices, filteredServices, selectedServiceId]
  );

  const selectedDoctor = selectedService ? getDoctorById(selectedService.doctorId) : undefined;

  // Clear selected slot if another tab or duration change creates an overlap
  useEffect(() => {
    if (!selectedDoctor || !selectedService || !selectedSlot) return;
    const conflict = findSlotConflict(
      selectedDoctor.id,
      selectedDate,
      selectedSlot,
      selectedService.durationMinutes
    );
    if (conflict) {
      setSelectedSlot('');
      setSlotError(`Selected slot is no longer available: ${conflict.reason}`);
    }
  }, [selectedDoctor, selectedService, selectedDate, selectedSlot, findSlotConflict]);

  const cannotConfirmReason = !selectedService
    ? 'Select a service to continue.'
    : !selectedSlot
      ? 'Select an available time slot above before confirming your appointment.'
      : '';

  const isConfirmUnavailable = Boolean(cannotConfirmReason) || isSubmitting;

  const onSubmit = (values: BookingFormValues) => {
    setSubmitError('');
    if (!selectedService || !selectedDoctor) return;
    if (!selectedSlot) {
      setSlotError('Please select an available time slot before confirming.');
      return;
    }

    const result = createBooking({
      serviceId: selectedService.id,
      date: selectedDate,
      timeSlot: selectedSlot,
      patientName: values.patientName,
      patientEmail: values.patientEmail,
      patientPhone: values.patientPhone,
      notes: values.notes ?? '',
    });

    if (!result.ok || !result.data) {
      setSubmitError(result.error ?? 'Could not reserve this slot. Please try another time.');
      setSelectedSlot('');
      return;
    }

    setSlotError('');
    setConfirmedBooking(result.data);
    setSelectedSlot('');
    reset();
  };

  const confirmedService = confirmedBooking
    ? services.find((s) => s.id === confirmedBooking.serviceId)
    : undefined;
  const confirmedDoctor = confirmedBooking
    ? getDoctorById(confirmedBooking.doctorId)
    : undefined;

  return (
    <div className="animate-view-fade space-y-10 pb-16">
      {/* Calm Clinic Hero Split */}
      <section className="overflow-hidden rounded-2xl border border-[#E3E6F0] bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-8 p-6 sm:p-9 lg:col-span-7 lg:p-11">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#3730A3]">
                Outpatient Care · Dental · Diagnostics
              </p>
              <h1 className="text-balance text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-tight text-[#0F172A]">
                Book your clinic visit in under a minute.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#475569]">
                Choose a specialist service, pick an open date and time window, and receive instant
                confirmation. Turnaround buffers and live conflict checks prevent double-booking
                across sessions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#3730A3] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#312E81]"
              >
                Choose a Service
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setWalkInOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#3730A3] hover:bg-[#EEF2FF] hover:text-[#3730A3]"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Walk-In Check-In
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span>Mon–Sat, 9:00 AM – 5:00 PM {tzShort}</span>
              <span aria-hidden="true">·</span>
              <span>{TURNAROUND_BUFFER_MINUTES}-min visit buffer</span>
              <span aria-hidden="true">·</span>
              <span>{activeServices.length} active services</span>
            </div>
          </div>

          <div className="relative min-h-[220px] bg-[#E8EEF0] lg:col-span-5 lg:min-h-[320px]">
            {heroImageError ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EEF2FF] to-[#E2E6F3] p-6 text-center text-[#3730A3]">
                <Stethoscope className="h-8 w-8" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#0F172A]">SlotSync Medical &amp; Dental</p>
              </div>
            ) : (
              <img
                src={CLINIC_HERO_IMAGE}
                alt="Calm modern SlotSync outpatient clinic reception with limestone walls and natural morning daylight"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageError(true)}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Main Booking Flow */}
      <section ref={bookingSectionRef} id="book-flow" className="scroll-mt-24">
        {activeServices.length === 0 ? (
          <div className="rounded-2xl border border-[#E3E6F0] bg-white px-6 py-16 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-[#64748B]" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-semibold text-[#0F172A]">
              No services are currently open for booking
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#475569]">
              All clinic services have been paused. Activate at least one service in the Services
              tab to resume online appointments.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="mt-5 rounded-lg bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#312E81]"
            >
              Manage Services
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Step 1: Service Picker */}
            <div className="space-y-5 lg:col-span-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#0F172A]">
                    01. Select a service
                  </h2>
                  <p className="mt-0.5 text-sm text-[#475569]">
                    Filter by specialty. Slot overlap checks adapt automatically to each visit&apos;s
                    duration.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWalkInOpen(true)}
                  className="text-xs font-semibold text-[#3730A3] underline underline-offset-2 hover:text-[#312E81]"
                >
                  Here now? Walk-in check-in
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Filter services by category"
                className="flex flex-wrap gap-1.5 rounded-xl bg-[#EEF0F7] p-1"
              >
                {CATEGORY_OPTIONS.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedCategory(category);
                        const nextList =
                          category === 'All'
                            ? activeServices
                            : activeServices.filter((s) => s.category === category);
                        if (nextList.length > 0 && !nextList.some((s) => s.id === selectedServiceId)) {
                          setSelectedServiceId(nextList[0].id);
                          setSelectedSlot('');
                          setSlotError('');
                        }
                      }}
                      className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="divide-y divide-[#E3E6F0] overflow-hidden rounded-2xl border border-[#E3E6F0] bg-white">
                {filteredServices.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#475569]">
                    No active services in {selectedCategory} right now.
                  </div>
                ) : (
                  filteredServices.map((service) => {
                    const doctor = getDoctorById(service.doctorId);
                    const isSelected = selectedService?.id === service.id;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => {
                          setSelectedServiceId(service.id);
                          setSelectedSlot('');
                          setSlotError('');
                          setSubmitError('');
                        }}
                        aria-pressed={isSelected}
                        className={`flex w-full items-start gap-4 p-4 text-left transition-colors sm:p-5 ${
                          isSelected ? 'bg-[#EEF2FF]' : 'bg-white hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#E3E6F0]">
                          {doctor?.avatarUrl ? (
                            <img
                              src={doctor.avatarUrl}
                              alt={doctor.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-top"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#475569]">
                              MD
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <h3
                              className={`text-base font-semibold ${
                                isSelected ? 'text-[#3730A3]' : 'text-[#0F172A]'
                              }`}
                            >
                              {service.name}
                            </h3>
                            <span className="shrink-0 font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                              {formatCurrency(service.price)}
                            </span>
                          </div>

                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                            <span>{service.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {service.durationMinutes} min
                            </span>
                            {doctor && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{doctor.name}</span>
                              </>
                            )}
                          </p>

                          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                            {service.description}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Step 2 & 3: Calendar, Time Slots & Validated Form */}
            <div className="space-y-6 lg:col-span-6">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[#0F172A]">
                  02. Pick date &amp; time
                </h2>
                <p className="mt-0.5 text-sm text-[#475569]">
                  {selectedDoctor
                    ? `${selectedDoctor.name} · Current time: ${formatCurrentClock(now)} ${tzShort}`
                    : `Current time: ${formatCurrentClock(now)} ${tzDisplay}`}
                </p>
              </div>

              <CalendarPicker
                selectedDate={selectedDate}
                onSelectDate={(dateKey) => {
                  setSelectedDate(dateKey);
                  setSelectedSlot('');
                  setSlotError('');
                  setSubmitError('');
                }}
                blockedDays={blockedDays}
              />

              {/* Time Slots with Live Past-Time, Exact & Buffer Conflict Detection */}
              <div className="rounded-2xl border border-[#E3E6F0] bg-white p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                    <Clock className="h-4 w-4 text-[#3730A3]" aria-hidden="true" />
                    <span>Available slots</span>
                  </div>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    {formatReadableDate(selectedDate)} · {tzShort}
                  </span>
                </div>

                {selectedDate === todayKey && !hasAnyFutureSlotToday(now) && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E3E6F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
                    <span>All slots for today have passed (current time: {formatCurrentClock(now)}).</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDate(findNextOpenDate(addDays(todayKey, 1)));
                        setSelectedSlot('');
                        setSlotError('');
                      }}
                      className="font-semibold text-[#3730A3] underline underline-offset-2"
                    >
                      Jump to next open day
                    </button>
                  </div>
                )}

                <div
                  role="group"
                  aria-label={`Time slots for ${formatReadableDate(selectedDate)} in ${tzDisplay}`}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4"
                >
                  {DAILY_TIME_SLOTS.map((slot) => {
                    const conflict =
                      selectedDoctor && selectedService
                        ? findSlotConflict(
                            selectedDoctor.id,
                            selectedDate,
                            slot,
                            selectedService.durationMinutes
                          )
                        : null;
                    const unavailable = Boolean(conflict);
                    const isSelected = selectedSlot === slot;
                    const hintText = conflict
                      ? conflict.kind === 'past'
                        ? 'Passed'
                        : conflict.kind === 'exact'
                          ? 'Booked'
                          : 'Buffer'
                      : undefined;

                    return (
                      <button
                        key={slot}
                        type="button"
                        aria-disabled={unavailable}
                        aria-pressed={isSelected}
                        title={conflict ? conflict.reason : undefined}
                        aria-label={`${formatTime12h(slot)} ${tzShort}${conflict ? `, unavailable: ${conflict.reason}` : ''}`}
                        onClick={() => {
                          if (conflict) {
                            setSlotError(`${formatTime12h(slot)} is unavailable: ${conflict.reason}`);
                            return;
                          }
                          setSelectedSlot(slot);
                          setSlotError('');
                          setSubmitError('');
                        }}
                        className={`min-h-[44px] rounded-lg border px-2 py-1.5 font-mono text-xs tabular-nums transition-colors ${
                          unavailable
                            ? 'cursor-not-allowed border-[#E3E6F0] bg-[#F8FAFC] text-[#94A3B8]'
                            : isSelected
                              ? 'border-[#3730A3] bg-[#3730A3] font-semibold text-white'
                              : 'border-[#E3E6F0] bg-white text-[#0F172A] hover:border-[#3730A3] hover:bg-[#EEF2FF] hover:text-[#3730A3]'
                        }`}
                      >
                        <span className={unavailable ? 'line-through' : ''}>{formatTime12h(slot)}</span>
                        {hintText && (
                          <span className="block font-sans text-[10px] font-medium text-[#94A3B8]">
                            {hintText}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 border-t border-[#EEF0F7] pt-2.5 text-[11px] text-[#64748B]">
                  Timezone: <span className="font-medium text-[#0F172A]">{tzDisplay}</span> · Dates stored in ISO (<span className="font-mono">YYYY-MM-DD</span>) · {TURNAROUND_BUFFER_MINUTES}-min buffer between visits.
                </p>

                {slotError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
                    {slotError}
                  </p>
                )}
              </div>

              {/* Step 3: Patient Details Form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4 rounded-2xl border border-[#E3E6F0] bg-white p-5 sm:p-6"
              >
                <div className="border-b border-[#EEF0F7] pb-3">
                  <h2 className="text-lg font-semibold tracking-tight text-[#0F172A]">
                    03. Your details &amp; appointment review
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Auto-filled from your selections above. Double-check before confirming.
                  </p>
                </div>

                {/* Auto-filled Appointment Review Fields */}
                <div className="grid grid-cols-1 gap-3 border-b border-[#EEF0F7] pb-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reviewDoctor"
                      className="mb-1 block text-xs font-semibold text-[#475569]"
                    >
                      Doctor
                    </label>
                    <input
                      id="reviewDoctor"
                      type="text"
                      readOnly
                      value={selectedDoctor ? `${selectedDoctor.name} (${selectedDoctor.role})` : 'Select a service'}
                      className="w-full cursor-default rounded-lg border border-[#E3E6F0] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reviewService"
                      className="mb-1 block text-xs font-semibold text-[#475569]"
                    >
                      Service &amp; fee
                    </label>
                    <input
                      id="reviewService"
                      type="text"
                      readOnly
                      value={
                        selectedService
                          ? `${selectedService.name} · ${formatCurrency(selectedService.price)}`
                          : 'Select a service'
                      }
                      className="w-full cursor-default rounded-lg border border-[#E3E6F0] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reviewDate"
                      className="mb-1 block text-xs font-semibold text-[#475569]"
                    >
                      Appointment date
                    </label>
                    <input
                      id="reviewDate"
                      type="text"
                      readOnly
                      value={selectedDate ? formatReadableDate(selectedDate) : 'Select a date'}
                      className="w-full cursor-default rounded-lg border border-[#E3E6F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs font-medium text-[#0F172A] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reviewTime"
                      className="mb-1 block text-xs font-semibold text-[#475569]"
                    >
                      Time slot ({tzShort})
                    </label>
                    <input
                      id="reviewTime"
                      type="text"
                      readOnly
                      value={
                        selectedSlot && selectedService
                          ? `${formatTime12h(selectedSlot)}–${getEndTimeLabel(selectedSlot, selectedService.durationMinutes)} (${selectedService.durationMinutes} min)`
                          : 'Select an available slot'
                      }
                      className={`w-full cursor-default rounded-lg border px-3 py-2 font-mono text-xs tabular-nums ${
                        selectedSlot
                          ? 'border-[#C7D2FE] bg-[#EEF2FF] font-semibold text-[#3730A3]'
                          : 'border-[#E3E6F0] bg-[#F8FAFC] text-[#64748B]'
                      }`}
                    />
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="patientName"
                    className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                  >
                    Full name
                  </label>
                  <input
                    id="patientName"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g., Jordan Patel"
                    {...register('patientName')}
                    aria-invalid={Boolean(errors.patientName)}
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors ${
                      errors.patientName ? 'border-[#DC2626]' : 'border-[#CBD5E1] focus:border-[#3730A3]'
                    }`}
                  />
                  {errors.patientName && (
                    <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                      {errors.patientName.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="patientEmail"
                      className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                    >
                      Email address
                    </label>
                    <input
                      id="patientEmail"
                      type="email"
                      autoComplete="email"
                      placeholder="jordan@example.com"
                      {...register('patientEmail')}
                      aria-invalid={Boolean(errors.patientEmail)}
                      className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors ${
                        errors.patientEmail
                          ? 'border-[#DC2626]'
                          : 'border-[#CBD5E1] focus:border-[#3730A3]'
                      }`}
                    />
                    {errors.patientEmail && (
                      <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                        {errors.patientEmail.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="patientPhone"
                      className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                    >
                      Phone number
                    </label>
                    <input
                      id="patientPhone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+1 (415) 555-0199"
                      {...register('patientPhone')}
                      aria-invalid={Boolean(errors.patientPhone)}
                      className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors ${
                        errors.patientPhone
                          ? 'border-[#DC2626]'
                          : 'border-[#CBD5E1] focus:border-[#3730A3]'
                      }`}
                    />
                    {errors.patientPhone && (
                      <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                        {errors.patientPhone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                  >
                    Symptoms or notes <span className="font-normal text-[#64748B]">(optional)</span>
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    placeholder="Share anything your clinician should prepare before your visit..."
                    {...register('notes')}
                    className="w-full resize-none rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#3730A3]"
                  />
                  {errors.notes && (
                    <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                      {errors.notes.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    aria-disabled={isConfirmUnavailable}
                    aria-describedby={cannotConfirmReason ? 'confirm-booking-hint' : undefined}
                    onClick={(e) => {
                      if (cannotConfirmReason) {
                        e.preventDefault();
                        setSlotError(cannotConfirmReason);
                      }
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
                      isConfirmUnavailable
                        ? 'cursor-not-allowed bg-[#94A3B8]'
                        : 'bg-[#3730A3] hover:bg-[#312E81]'
                    }`}
                  >
                    Confirm Appointment
                  </button>
                  {cannotConfirmReason && (
                    <p id="confirm-booking-hint" className="text-center text-xs text-[#64748B]">
                      {cannotConfirmReason}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      {/* Focus-Trapped Booking Confirmation Modal */}
      <AccessibleModal
        open={Boolean(confirmedBooking)}
        title={
          confirmedBooking?.source === 'Walk-In'
            ? 'Walk-in check-in confirmed'
            : 'Appointment request received'
        }
        subtitle={
          confirmedBooking?.source === 'Walk-In'
            ? `Checked in immediately as Confirmed · Token ${confirmedBooking.tokenNumber ?? '—'}`
            : 'Your slot and turnaround buffer are now locked across open tabs.'
        }
        onClose={() => setConfirmedBooking(null)}
      >
        {confirmedBooking && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#EEF2FF] p-4 text-[#3730A3]">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-[#312E81]">Confirmation reference</p>
                  <p className="font-mono text-lg font-semibold tracking-wide text-[#0F172A] tabular-nums">
                    {confirmedBooking.reference}
                  </p>
                </div>
              </div>
              {confirmedBooking.source === 'Walk-In' && confirmedBooking.tokenNumber && (
                <div className="text-right">
                  <p className="text-xs font-medium text-[#312E81]">Queue token</p>
                  <p className="font-mono text-xl font-bold text-[#3730A3] tabular-nums">
                    {confirmedBooking.tokenNumber}
                  </p>
                </div>
              )}
            </div>

            <dl className="divide-y divide-[#EEF0F7] rounded-xl border border-[#E3E6F0] px-4 text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[#64748B]">Patient</dt>
                <dd className="text-right font-medium text-[#0F172A]">
                  {confirmedBooking.patientName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[#64748B]">Service</dt>
                <dd className="text-right font-medium text-[#0F172A]">
                  {confirmedService?.name ?? 'Clinic Visit'} ({confirmedBooking.durationMinutes} min)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[#64748B]">Doctor</dt>
                <dd className="text-right font-medium text-[#0F172A]">
                  {confirmedDoctor?.name ?? 'Assigned Specialist'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[#64748B]">Date &amp; Time</dt>
                <dd className="text-right font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                  {formatReadableDate(confirmedBooking.date)} ·{' '}
                  {formatTime12h(confirmedBooking.timeSlot)}–
                  {getEndTimeLabel(confirmedBooking.timeSlot, confirmedBooking.durationMinutes)} {tzShort}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[#64748B]">Recorded</dt>
                <dd className="text-right font-mono text-xs text-[#64748B] tabular-nums">
                  {formatAuditTimestamp(confirmedBooking.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[#64748B]">Estimated fee</dt>
                <dd className="text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                  {formatCurrency(confirmedBooking.fee)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  onNavigate('dashboard');
                }}
                className="flex-1 rounded-lg bg-[#3730A3] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#312E81]"
              >
                View in Schedule
              </button>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                Book Another
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>

      {/* Walk-In Patient Registration Modal */}
      <WalkInModal
        open={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        onCreated={(created) => {
          setConfirmedBooking(created);
        }}
      />
    </div>
  );
}

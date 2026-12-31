import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Download,
  History,
  RotateCcw,
  Search,
  UserPlus,
  UserX,
  XCircle,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { Booking, BookingStatus, NON_BLOCKING_STATUSES } from '../types/clinic';
import {
  DAILY_TIME_SLOTS,
  TURNAROUND_BUFFER_MINUTES,
  addDays,
  formatAuditTimestamp,
  formatCurrency,
  formatCurrentClock,
  formatReadableDate,
  formatShortDate,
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

const STATUS_TABS: ('All' | BookingStatus)[] = [
  'All',
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled by Patient',
  'Cancelled by Clinic',
  'No-Show',
];

const POLICY_OUTCOMES: { status: BookingStatus; description: string }[] = [
  {
    status: 'Cancelled by Patient',
    description: 'Patient requested cancellation; slot reopens immediately.',
  },
  {
    status: 'Cancelled by Clinic',
    description: 'Provider or facility change; notify patient and offer reschedule.',
  },
  {
    status: 'No-Show',
    description: 'Patient did not arrive within the clinic grace window.',
  },
];

const STATUS_STYLE: Record<BookingStatus, { text: string; icon: typeof Clock }> = {
  Pending: { text: 'text-[#B45309]', icon: Clock },
  Confirmed: { text: 'text-[#0F766E]', icon: CheckCircle2 },
  'In Progress': { text: 'text-[#1D4ED8]', icon: Activity },
  Completed: { text: 'text-[#047857]', icon: Check },
  'Cancelled by Patient': { text: 'text-[#B91C1C]', icon: XCircle },
  'Cancelled by Clinic': { text: 'text-[#9F1239]', icon: XCircle },
  'No-Show': { text: 'text-[#475569]', icon: UserX },
};

interface ToastState {
  tone: 'success' | 'error';
  message: string;
}

export function AdminDashboardView() {
  const {
    now,
    bookings,
    blockedDays,
    simulateWriteFailure,
    setSimulateWriteFailure,
    pendingBookingIds,
    getDoctorById,
    getServiceById,
    findSlotConflict,
    updateBookingStatus,
    rescheduleBooking,
    resetDemoData,
  } = useClinic();

  const tzShort = getTimezoneShortLabel(now);
  const tzDisplay = getTimezoneDisplayLabel(now);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | 'Online' | 'Walk-In'>('All');
  const [dateScope, setDateScope] = useState<'all' | 'today' | 'upcoming'>('all');
  const [viewRole, setViewRole] = useState<'admin' | 'client'>('admin');
  const [walkInOpen, setWalkInOpen] = useState(false);

  const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');

  const [policyTarget, setPolicyTarget] = useState<Booking | null>(null);
  const [policyStatus, setPolicyStatus] = useState<BookingStatus>('Cancelled by Patient');
  const [policyReason, setPolicyReason] = useState('');

  const [historyTarget, setHistoryTarget] = useState<Booking | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const todayKey = getTodayKey();

  const runLoad = (shouldFail = false) => {
    setLoadError(null);
    setIsLoading(true);
    window.setTimeout(() => {
      if (shouldFail) {
        setLoadError('Could not reach the schedule store. Check your connection and try again.');
      }
      setIsLoading(false);
    }, 280);
  };

  useEffect(() => {
    runLoad(false);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const kpis = useMemo(() => {
    const todayActiveList = bookings.filter(
      (b) => b.date === todayKey && !NON_BLOCKING_STATUSES.includes(b.status)
    );
    const todayActive = todayActiveList.length;
    const todayWalkIns = todayActiveList.filter((b) => b.source === 'Walk-In').length;
    const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
    const completedCount = bookings.filter((b) => b.status === 'Completed').length;
    const estimatedRevenue = bookings
      .filter(
        (b) =>
          b.status === 'Confirmed' ||
          b.status === 'In Progress' ||
          b.status === 'Completed'
      )
      .reduce((sum, b) => sum + b.fee, 0);

    return { todayActive, todayWalkIns, pendingCount, completedCount, estimatedRevenue };
  }, [bookings, todayKey]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...bookings]
      .filter((bk) => {
        if (statusFilter !== 'All' && bk.status !== statusFilter) return false;
        const bkSource = bk.source ?? 'Online';
        if (sourceFilter !== 'All' && bkSource !== sourceFilter) return false;
        if (dateScope === 'today' && bk.date !== todayKey) return false;
        if (dateScope === 'upcoming' && bk.date < todayKey) return false;
        if (!q) return true;
        const serviceName = getServiceById(bk.serviceId)?.name ?? '';
        const doctorName = getDoctorById(bk.doctorId)?.name ?? '';
        return (
          bk.patientName.toLowerCase().includes(q) ||
          bk.patientEmail.toLowerCase().includes(q) ||
          bk.reference.toLowerCase().includes(q) ||
          (bk.tokenNumber ?? '').toLowerCase().includes(q) ||
          serviceName.toLowerCase().includes(q) ||
          doctorName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));
  }, [bookings, statusFilter, sourceFilter, dateScope, searchQuery, todayKey, getServiceById, getDoctorById]);

  const handleStatusChange = async (bk: Booking, nextStatus: BookingStatus, reason?: string) => {
    const result = await updateBookingStatus(bk.id, nextStatus, reason);
    if (!result.ok) {
      setToast({
        tone: 'error',
        message: result.error ?? 'Update failed and was rolled back.',
      });
      return;
    }
    setToast({
      tone: 'success',
      message: `${bk.patientName} updated to ${nextStatus}.`,
    });
  };

  const openReschedule = (bk: Booking) => {
    setRescheduleTarget(bk);
    let initialDate = bk.date >= todayKey ? bk.date : todayKey;
    if (initialDate === todayKey && !hasAnyFutureSlotToday()) {
      initialDate = addDays(todayKey, 1);
      while (isWeekend(initialDate)) initialDate = addDays(initialDate, 1);
    }
    setNewDate(initialDate);
    setNewSlot('');
    setRescheduleReason('');
    setRescheduleError('');
  };

  const confirmReschedule = async () => {
    if (!rescheduleTarget) return;
    if (!newDate || !newSlot) {
      setRescheduleError('Select an available date and time window before saving.');
      return;
    }
    const target = rescheduleTarget;
    setRescheduleTarget(null);
    const result = await rescheduleBooking(target.id, newDate, newSlot, rescheduleReason);
    if (!result.ok) {
      setToast({
        tone: 'error',
        message: result.error ?? 'Reschedule failed and was rolled back.',
      });
      return;
    }
    setToast({
      tone: 'success',
      message: `Rescheduled ${target.patientName} to ${formatShortDate(newDate)} at ${formatTime12h(newSlot)} ${tzShort}.`,
    });
  };

  const openPolicyModal = (bk: Booking) => {
    setPolicyTarget(bk);
    setPolicyStatus('Cancelled by Patient');
    setPolicyReason('');
  };

  const confirmPolicyOutcome = async () => {
    if (!policyTarget) return;
    const target = policyTarget;
    setPolicyTarget(null);
    await handleStatusChange(target, policyStatus, policyReason);
  };

  const exportCsv = () => {
    const header = [
      'Reference',
      'Source',
      'Token',
      'Date (ISO)',
      `Time (${tzShort})`,
      'Duration (min)',
      'Patient',
      'Email',
      'Phone',
      'Service',
      'Doctor',
      'Status',
      'Reason',
      'Fee',
      'Last Updated (UTC)',
    ];
    const rows = filteredBookings.map((bk) => [
      bk.reference,
      bk.source ?? 'Online',
      bk.tokenNumber ?? '',
      bk.date,
      formatTime12h(bk.timeSlot),
      String(bk.durationMinutes),
      bk.patientName,
      bk.patientEmail,
      bk.patientPhone,
      getServiceById(bk.serviceId)?.name ?? '',
      getDoctorById(bk.doctorId)?.name ?? '',
      bk.status,
      bk.statusReason ?? '',
      String(bk.fee),
      bk.updatedAt,
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `slotsync-schedule-${todayKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setToast({ tone: 'success', message: 'Exported filtered schedule to CSV.' });
  };

  const handleReset = () => {
    resetDemoData();
    setSearchQuery('');
    setStatusFilter('All');
    setSourceFilter('All');
    setDateScope('all');
    setSimulateWriteFailure(false);
    runLoad(false);
    setToast({ tone: 'success', message: 'Restored default demo appointments and history.' });
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    sourceFilter !== 'All' ||
    dateScope !== 'all';

  return (
    <div className="animate-view-fade space-y-6 pb-16">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Schedule Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Local time: <span className="font-medium text-[#0F172A]">{formatCurrentClock(now)} {tzDisplay}</span> ·{' '}
            {TURNAROUND_BUFFER_MINUTES}-min buffer enforced across tabs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Schedule view role"
            className="flex items-center gap-1 rounded-lg bg-[#EEF0F7] p-1"
          >
            {(['admin', 'client'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setViewRole(role)}
                aria-pressed={viewRole === role}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  viewRole === role
                    ? 'bg-white text-[#3730A3] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {role === 'admin' ? 'Admin' : 'Client'}
              </button>
            ))}
          </div>

          {viewRole === 'admin' && (
            <>
              <button
                type="button"
                onClick={() => setWalkInOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3730A3] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#312E81]"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Walk-In
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => runLoad(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                Test Error State
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Demo
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Toast (Success or Optimistic Rollback Error) */}
      {toast && (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            toast.tone === 'error'
              ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
              : 'border-[#C7D2FE] bg-[#EEF2FF] text-[#3730A3]'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="shrink-0 underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error State Panel */}
      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-white px-6 py-14 text-center"
        >
          <AlertCircle className="mx-auto h-8 w-8 text-[#B91C1C]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A]">Unable to load schedule</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#475569]">{loadError}</p>
          <button
            type="button"
            onClick={() => runLoad(false)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#312E81]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* KPI Row with Skeletons */}
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Loading summary metrics">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-[#E3E6F0] bg-white p-5">
                  <div className="h-3.5 w-28 rounded bg-[#E3E6F0]" />
                  <div className="mt-3 h-8 w-16 rounded bg-[#E3E6F0]" />
                  <div className="mt-2 h-3 w-24 rounded bg-[#EEF0F7]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#E3E6F0] bg-white p-5">
                <p className="text-xs font-medium text-[#64748B]">Today&apos;s Appointments</p>
                <p className="mt-2 font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
                  {kpis.todayActive}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {formatShortDate(todayKey)} ·{' '}
                  <span className="font-mono tabular-nums">{kpis.todayWalkIns}</span> walk-in
                  {kpis.todayWalkIns === 1 ? '' : 's'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E3E6F0] bg-white p-5">
                <p className="text-xs font-medium text-[#64748B]">Pending Approvals</p>
                <p className="mt-2 font-mono text-3xl font-semibold text-[#B45309] tabular-nums">
                  {kpis.pendingCount}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">Awaiting confirmation</p>
              </div>

              <div className="rounded-2xl border border-[#E3E6F0] bg-white p-5">
                <p className="text-xs font-medium text-[#64748B]">Completed</p>
                <p className="mt-2 font-mono text-3xl font-semibold text-[#1D4ED8] tabular-nums">
                  {kpis.completedCount}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">Visits closed out</p>
              </div>

              <div className="rounded-2xl border border-[#E3E6F0] bg-white p-5">
                <p className="text-xs font-medium text-[#64748B]">Estimated Revenue</p>
                <p className="mt-2 font-mono text-3xl font-semibold text-[#3730A3] tabular-nums">
                  {formatCurrency(kpis.estimatedRevenue)}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">Confirmed &amp; completed</p>
              </div>
            </div>
          )}

          {/* Filter, Search & Rollback Test Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E3E6F0] bg-white p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search patient, doctor, service, or ref..."
                  aria-label="Search appointments"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#3730A3]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {viewRole === 'admin' && (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#475569]">
                    <input
                      type="checkbox"
                      checked={simulateWriteFailure}
                      onChange={(e) => setSimulateWriteFailure(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#B91C1C]"
                    />
                    <span>Simulate write failure (test rollback)</span>
                  </label>
                )}

                <div
                  role="group"
                  aria-label="Filter by visit source"
                  className="flex items-center gap-1 rounded-lg bg-[#EEF0F7] p-1"
                >
                  {(['All', 'Online', 'Walk-In'] as const).map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setSourceFilter(src)}
                      className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        sourceFilter === src
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {src === 'All' ? 'All Types' : src}
                    </button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Filter by date scope"
                  className="flex items-center gap-1 rounded-lg bg-[#EEF0F7] p-1"
                >
                  {(
                    [
                      { id: 'all', label: 'All Dates' },
                      { id: 'today', label: 'Today' },
                      { id: 'upcoming', label: 'Upcoming' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDateScope(opt.id)}
                      className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        dateScope === opt.id
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filter appointments by status"
              className="flex flex-wrap items-center gap-1 border-t border-[#EEF0F7] pt-3"
            >
              {STATUS_TABS.map((status) => {
                const isActive = statusFilter === status;
                const count =
                  status === 'All'
                    ? bookings.length
                    : bookings.filter((b) => b.status === status).length;
                return (
                  <button
                    key={status}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStatusFilter(status)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#3730A3] text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    {status}{' '}
                    <span
                      className={`font-mono tabular-nums ${
                        isActive ? 'text-indigo-100' : 'text-[#64748B]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Appointments Table (Desktop) & Stacked Cards (Mobile) */}
          <div className="overflow-hidden rounded-2xl border border-[#E3E6F0] bg-white">
            {isLoading ? (
              <div className="divide-y divide-[#EEF0F7] p-4" aria-label="Loading appointments">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div key={row} className="flex animate-pulse items-center justify-between gap-4 py-4">
                    <div className="h-4 w-24 rounded bg-[#E3E6F0]" />
                    <div className="h-4 w-36 rounded bg-[#E3E6F0]" />
                    <div className="hidden h-4 w-44 rounded bg-[#E3E6F0] md:block" />
                    <div className="h-4 w-20 rounded bg-[#E3E6F0]" />
                    <div className="h-8 w-28 rounded bg-[#E3E6F0]" />
                  </div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <CalendarClock className="mx-auto h-8 w-8 text-[#64748B]" aria-hidden="true" />
                <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
                  No appointments scheduled yet
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Once patients submit bookings, their requests and audit history will appear here.
                </p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <CalendarClock className="mx-auto h-8 w-8 text-[#64748B]" aria-hidden="true" />
                <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
                  No appointments match your current filters
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  {searchQuery
                    ? `No results for "${searchQuery}" under ${statusFilter}.`
                    : `There are zero visits marked "${statusFilter}" for the selected date range.`}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                      setSourceFilter('All');
                      setDateScope('all');
                    }}
                    className="mt-4 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E3E6F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                      <tr>
                        <th className="px-5 py-3">Date &amp; Time ({tzShort})</th>
                        <th className="px-4 py-3">Patient</th>
                        <th className="px-4 py-3">Service &amp; Doctor</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Fee</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0F7]">
                      {filteredBookings.map((bk) => {
                        const service = getServiceById(bk.serviceId);
                        const doctor = getDoctorById(bk.doctorId);
                        const meta = STATUS_STYLE[bk.status];
                        const StatusIcon = meta.icon;
                        const isSaving = pendingBookingIds.has(bk.id);
                        const isInProgress = bk.status === 'In Progress';
                        const isCompleted = bk.status === 'Completed';
                        const isCancelledOrNoShow = NON_BLOCKING_STATUSES.includes(bk.status);
                        const isLocked = isCompleted || isCancelledOrNoShow;
                        const lockedReason = isCompleted
                          ? 'Completed visits cannot be rescheduled or cancelled.'
                          : isCancelledOrNoShow
                            ? 'Cancelled or no-show visits cannot be modified.'
                            : undefined;
                        const rescheduleDisabled = isSaving || isLocked || isInProgress;
                        const rescheduleTitle = isInProgress
                          ? 'Cannot reschedule while service is in progress.'
                          : lockedReason;

                        return (
                          <tr
                            key={bk.id}
                            className={`transition-opacity hover:bg-[#FAFBFD] ${
                              isSaving ? 'opacity-65' : ''
                            }`}
                          >
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                                {formatShortDate(bk.date)}
                              </div>
                              <div className="font-mono text-xs text-[#64748B] tabular-nums">
                                {formatTime12h(bk.timeSlot)}–{getEndTimeLabel(bk.timeSlot, bk.durationMinutes)}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-medium text-[#0F172A]">{bk.patientName}</div>
                              <div className="text-xs text-[#64748B]">
                                <span className="font-mono">{bk.reference}</span>
                                {bk.source === 'Walk-In' && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="font-medium text-[#3730A3]">
                                      Walk-In{bk.tokenNumber ? ` ${bk.tokenNumber}` : ''}
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true"> · </span>
                                {bk.patientPhone}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-medium text-[#0F172A]">
                                {service?.name ?? 'Clinic Visit'}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {doctor?.name ?? '—'} ·{' '}
                                <span className="font-mono tabular-nums">{bk.durationMinutes} min</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${
                                  bk.status === 'Completed'
                                    ? 'rounded-md bg-[#047857] px-2.5 py-1 text-white'
                                    : meta.text
                                }`}
                              >
                                <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                {bk.status}
                              </span>
                              {bk.statusReason && (
                                <p className="mt-0.5 max-w-[200px] truncate text-[11px] text-[#64748B]" title={bk.statusReason}>
                                  {bk.statusReason}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                              {formatCurrency(bk.fee)}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                                {viewRole === 'admin' && bk.status === 'Pending' && (
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => handleStatusChange(bk, 'Confirmed')}
                                    className="rounded-md bg-[#3730A3] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#312E81] disabled:cursor-not-allowed disabled:opacity-45"
                                  >
                                    Approve
                                  </button>
                                )}
                                {viewRole === 'admin' && bk.status === 'Confirmed' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => handleStatusChange(bk, 'In Progress')}
                                      className="rounded-md bg-[#1D4ED8] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                      In Progress
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => handleStatusChange(bk, 'Completed')}
                                      className="rounded-md border border-[#047857] bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#ECFDF5] disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                      Complete
                                    </button>
                                  </>
                                )}
                                {viewRole === 'admin' && bk.status === 'In Progress' && (
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => handleStatusChange(bk, 'Completed')}
                                    className="rounded-md border border-[#047857] bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#ECFDF5] disabled:cursor-not-allowed disabled:opacity-45"
                                  >
                                    Complete
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={rescheduleDisabled}
                                  title={rescheduleTitle}
                                  aria-disabled={rescheduleDisabled}
                                  onClick={() => openReschedule(bk)}
                                  className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:border-[#E3E6F0] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
                                >
                                  Reschedule
                                </button>
                                <button
                                  type="button"
                                  disabled={isSaving || isLocked}
                                  title={lockedReason}
                                  aria-disabled={isSaving || isLocked}
                                  onClick={() => openPolicyModal(bk)}
                                  className="rounded-md border border-[#FECACA] bg-white px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:border-[#E3E6F0] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
                                >
                                  {viewRole === 'client' ? 'Cancel' : 'Cancel / Policy'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setHistoryTarget(bk)}
                                  aria-label={`View activity history for ${bk.patientName}`}
                                  title="Activity history"
                                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3E6F0] text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                                >
                                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="divide-y divide-[#EEF0F7] md:hidden">
                  {filteredBookings.map((bk) => {
                    const service = getServiceById(bk.serviceId);
                    const doctor = getDoctorById(bk.doctorId);
                    const meta = STATUS_STYLE[bk.status];
                    const StatusIcon = meta.icon;
                    const isSaving = pendingBookingIds.has(bk.id);
                    const isInProgress = bk.status === 'In Progress';
                    const isCompleted = bk.status === 'Completed';
                    const isCancelledOrNoShow = NON_BLOCKING_STATUSES.includes(bk.status);
                    const isLocked = isCompleted || isCancelledOrNoShow;
                    const lockedReason = isCompleted
                      ? 'Completed visits cannot be rescheduled or cancelled.'
                      : isCancelledOrNoShow
                        ? 'Cancelled or no-show visits cannot be modified.'
                        : undefined;
                    const rescheduleDisabled = isSaving || isLocked || isInProgress;
                    const rescheduleTitle = isInProgress
                      ? 'Cannot reschedule while service is in progress.'
                      : lockedReason;

                    return (
                      <article key={bk.id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-[#0F172A]">{bk.patientName}</p>
                            <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                              {formatShortDate(bk.date)} · {formatTime12h(bk.timeSlot)} {tzShort} ·{' '}
                              {bk.source === 'Walk-In' && bk.tokenNumber ? `${bk.tokenNumber} · ` : ''}
                              {bk.reference}
                            </p>
                          </div>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 text-right text-xs font-semibold ${
                              bk.status === 'Completed'
                                ? 'rounded-md bg-[#047857] px-2 py-0.5 text-white'
                                : meta.text
                            }`}
                          >
                            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {bk.status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                          <span>
                            {service?.name ?? 'Clinic Visit'} · {doctor?.name ?? '—'}
                          </span>
                          <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                            {formatCurrency(bk.fee)}
                          </span>
                        </div>

                        {bk.statusReason && (
                          <p className="text-xs text-[#64748B]">Note: {bk.statusReason}</p>
                        )}

                        <div className="flex flex-wrap gap-2 pt-1">
                          {viewRole === 'admin' && bk.status === 'Pending' && (
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleStatusChange(bk, 'Confirmed')}
                              className="min-h-[38px] flex-1 rounded-lg bg-[#3730A3] px-3 text-xs font-semibold text-white disabled:opacity-45"
                            >
                              Approve
                            </button>
                          )}
                          {viewRole === 'admin' && bk.status === 'Confirmed' && (
                            <>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleStatusChange(bk, 'In Progress')}
                                className="min-h-[38px] flex-1 rounded-lg bg-[#1D4ED8] px-3 text-xs font-semibold text-white disabled:opacity-45"
                              >
                                In Progress
                              </button>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleStatusChange(bk, 'Completed')}
                                className="min-h-[38px] flex-1 rounded-lg border border-[#047857] bg-transparent px-3 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#ECFDF5] disabled:opacity-45"
                              >
                                Complete
                              </button>
                            </>
                          )}
                          {viewRole === 'admin' && bk.status === 'In Progress' && (
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleStatusChange(bk, 'Completed')}
                              className="min-h-[38px] flex-1 rounded-lg border border-[#047857] bg-transparent px-3 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#ECFDF5] disabled:opacity-45"
                            >
                              Complete
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={rescheduleDisabled}
                            title={rescheduleTitle}
                            onClick={() => openReschedule(bk)}
                            className="min-h-[38px] flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0F172A] disabled:cursor-not-allowed disabled:border-[#E3E6F0] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            disabled={isSaving || isLocked}
                            title={lockedReason}
                            onClick={() => openPolicyModal(bk)}
                            className="min-h-[38px] rounded-lg border border-[#FECACA] bg-white px-3 text-xs font-medium text-[#B91C1C] disabled:cursor-not-allowed disabled:border-[#E3E6F0] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
                          >
                            {viewRole === 'client' ? 'Cancel' : 'Cancel / Policy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryTarget(bk)}
                            aria-label={`View activity history for ${bk.patientName}`}
                            className="min-h-[38px] rounded-lg border border-[#E3E6F0] bg-white px-3 text-xs font-medium text-[#475569]"
                          >
                            History
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* Reschedule Modal with Overlap Validation */}
      <AccessibleModal
        open={Boolean(rescheduleTarget)}
        title="Reschedule appointment"
        subtitle={
          rescheduleTarget
            ? `${rescheduleTarget.patientName} · ${getServiceById(rescheduleTarget.serviceId)?.name ?? ''} (${rescheduleTarget.durationMinutes} min)`
            : undefined
        }
        onClose={() => setRescheduleTarget(null)}
        maxWidthClass="max-w-xl"
      >
        {rescheduleTarget && (
          <div className="space-y-4">
            <CalendarPicker
              selectedDate={newDate}
              onSelectDate={(d) => {
                setNewDate(d);
                setNewSlot('');
                setRescheduleError('');
              }}
              blockedDays={blockedDays}
            />

            <div>
              <p className="mb-2 text-xs font-semibold text-[#0F172A]">
                Pick a new time slot for {formatReadableDate(newDate)} ({tzShort})
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {DAILY_TIME_SLOTS.map((slot) => {
                  const conflict = findSlotConflict(
                    rescheduleTarget.doctorId,
                    newDate,
                    slot,
                    rescheduleTarget.durationMinutes,
                    rescheduleTarget.id
                  );
                  const unavailable = Boolean(conflict);
                  const selected = newSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-disabled={unavailable}
                      title={conflict?.reason}
                      onClick={() => {
                        if (conflict) {
                          setRescheduleError(conflict.reason);
                          return;
                        }
                        setNewSlot(slot);
                        setRescheduleError('');
                      }}
                      className={`min-h-[40px] rounded-lg border px-2 font-mono text-xs tabular-nums transition-colors ${
                        unavailable
                          ? 'cursor-not-allowed border-[#E3E6F0] bg-[#F8FAFC] text-[#94A3B8]'
                          : selected
                            ? 'border-[#3730A3] bg-[#3730A3] font-semibold text-white'
                            : 'border-[#E3E6F0] text-[#0F172A] hover:border-[#3730A3] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <span className={unavailable ? 'line-through' : ''}>{formatTime12h(slot)}</span>
                      {conflict && (
                        <span className="block font-sans text-[10px]">
                          {conflict.kind === 'past'
                            ? 'Passed'
                            : conflict.kind === 'exact'
                              ? 'Booked'
                              : 'Buffer'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {rescheduleError && (
                <p role="alert" id="reschedule-slot-error" className="mt-2 text-xs font-medium text-[#B91C1C]">
                  {rescheduleError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="rescheduleReason"
                className="mb-1 block text-xs font-semibold text-[#0F172A]"
              >
                Reason <span className="font-normal text-[#64748B]">(optional, logged in history)</span>
              </label>
              <input
                id="rescheduleReason"
                type="text"
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                placeholder="e.g., Patient requested later afternoon window"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
              />
            </div>

            <div className="flex flex-col items-end gap-2 border-t border-[#EEF0F7] pt-4">
              {!newSlot && (
                <p id="reschedule-save-hint" className="text-xs text-[#64748B]">
                  Select an available time slot above to save the new appointment time.
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  aria-disabled={!newSlot}
                  aria-describedby={!newSlot ? 'reschedule-save-hint' : undefined}
                  onClick={confirmReschedule}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
                    !newSlot
                      ? 'cursor-not-allowed bg-[#94A3B8]'
                      : 'bg-[#3730A3] hover:bg-[#312E81]'
                  }`}
                >
                  Save New Time
                </button>
              </div>
            </div>
          </div>
        )}
      </AccessibleModal>

      {/* Cancellation & No-Show Policy Modal */}
      <AccessibleModal
        open={Boolean(policyTarget)}
        title={viewRole === 'client' ? 'Cancel appointment' : 'Update appointment outcome'}
        subtitle={
          policyTarget
            ? `${policyTarget.patientName} · ${formatShortDate(policyTarget.date)}, ${formatTime12h(policyTarget.timeSlot)} ${tzShort}`
            : undefined
        }
        onClose={() => setPolicyTarget(null)}
      >
        {policyTarget && (
          <div className="space-y-4">
            {viewRole === 'client' ? (
              <p className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]">
                Cancelling will release your slot immediately and lock all other actions on this
                appointment.
              </p>
            ) : (
              <fieldset className="space-y-2">
                <legend className="mb-1 text-xs font-semibold text-[#0F172A]">Select policy status</legend>
                {POLICY_OUTCOMES.map((option) => {
                  const checked = policyStatus === option.status;
                  return (
                    <label
                      key={option.status}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                        checked
                          ? 'border-[#3730A3] bg-[#EEF2FF]'
                          : 'border-[#E3E6F0] bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="policyStatus"
                        checked={checked}
                        onChange={() => setPolicyStatus(option.status)}
                        className="mt-0.5 accent-[#3730A3]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-[#0F172A]">
                          {option.status}
                        </span>
                        <span className="block text-xs text-[#64748B]">{option.description}</span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            )}

            <div>
              <label htmlFor="policyReason" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Reason or note <span className="font-normal text-[#64748B]">(optional)</span>
              </label>
              <textarea
                id="policyReason"
                rows={2}
                value={policyReason}
                onChange={(e) => setPolicyReason(e.target.value)}
                placeholder={
                  viewRole === 'client'
                    ? 'e.g., Schedule conflict, feeling better'
                    : 'e.g., Called front desk 3 hours prior to reschedule'
                }
                className="w-full resize-none rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-[#EEF0F7] pt-4">
              <button
                type="button"
                onClick={() => setPolicyTarget(null)}
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Keep Scheduled
              </button>
              <button
                type="button"
                onClick={confirmPolicyOutcome}
                className="rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#991B1B]"
              >
                {viewRole === 'client' ? 'Confirm Cancellation' : 'Confirm Outcome'}
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>

      {/* Audit Trail / History Modal */}
      <AccessibleModal
        open={Boolean(historyTarget)}
        title="Appointment activity history"
        subtitle={
          historyTarget
            ? `${historyTarget.patientName} · ${historyTarget.reference}`
            : undefined
        }
        onClose={() => setHistoryTarget(null)}
      >
        {historyTarget && (
          <div className="space-y-4">
            <ol className="divide-y divide-[#EEF0F7] rounded-xl border border-[#E3E6F0] px-4">
              {historyTarget.history.map((entry) => (
                <li key={entry.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[#0F172A]">{entry.action}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[#64748B] tabular-nums">
                      {formatAuditTimestamp(entry.timestamp)}
                    </span>
                  </div>
                  {entry.note && <p className="mt-0.5 text-xs text-[#475569]">{entry.note}</p>}
                </li>
              ))}
            </ol>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHistoryTarget(null)}
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Close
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
          setToast({
            tone: 'success',
            message: `Walk-in checked in: ${created.patientName} (Token ${created.tokenNumber ?? '—'}) at ${formatTime12h(created.timeSlot)} ${tzShort}.`,
          });
        }}
      />
    </div>
  );
}

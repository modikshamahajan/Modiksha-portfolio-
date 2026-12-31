import { FormEvent, useState } from 'react';
import { CalendarOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { ClinicService, ServiceCategory } from '../types/clinic';
import { formatCurrency, formatReadableDate, getTodayKey } from '../utils/dateUtils';
import { AccessibleModal } from './AccessibleModal';

const CATEGORIES: ServiceCategory[] = ['Consultation', 'Dental', 'Diagnostics', 'Wellness'];

interface ServiceFormState {
  id?: string;
  name: string;
  category: ServiceCategory;
  doctorId: string;
  durationMinutes: number;
  price: number;
  description: string;
  active: boolean;
}

export function ServicesAvailabilityView() {
  const {
    services,
    doctors,
    blockedDays,
    getDoctorById,
    toggleServiceActive,
    saveService,
    addBlockedDay,
    removeBlockedDay,
  } = useClinic();

  const [editingService, setEditingService] = useState<ServiceFormState | null>(null);
  const [formError, setFormError] = useState('');
  const [blockDate, setBlockDate] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [blockError, setBlockError] = useState('');

  const todayKey = getTodayKey();

  const openNewService = () => {
    setFormError('');
    setEditingService({
      name: '',
      category: 'Consultation',
      doctorId: doctors[0]?.id ?? '',
      durationMinutes: 30,
      price: 90,
      description: '',
      active: true,
    });
  };

  const openEditService = (svc: ClinicService) => {
    setFormError('');
    setEditingService({ ...svc });
  };

  const handleSaveService = (event: FormEvent) => {
    event.preventDefault();
    if (!editingService) return;
    if (!editingService.name.trim()) {
      setFormError('Service name is required.');
      return;
    }
    if (editingService.durationMinutes < 10 || editingService.durationMinutes > 180) {
      setFormError('Duration must be between 10 and 180 minutes.');
      return;
    }
    if (editingService.price < 0) {
      setFormError('Price cannot be negative.');
      return;
    }

    saveService({
      ...editingService,
      name: editingService.name.trim(),
      description:
        editingService.description.trim() || 'In-clinic specialist appointment and review.',
    });
    setEditingService(null);
  };

  const handleBlockDay = (event: FormEvent) => {
    event.preventDefault();
    if (!blockDate) {
      setBlockError('Select a date to block.');
      return;
    }
    if (blockDate < todayKey) {
      setBlockError('Choose today or a future date.');
      return;
    }
    setBlockError('');
    addBlockedDay(blockDate, blockReason);
    setBlockDate('');
    setBlockReason('');
  };

  return (
    <div className="animate-view-fade space-y-8 pb-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Services &amp; Hours
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Toggle offerings on or off, update pricing and duration, or block clinic days off.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewService}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#312E81]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Service
        </button>
      </div>

      {/* Services List */}
      <section aria-labelledby="services-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="services-heading" className="text-base font-semibold text-[#0F172A]">
            Clinic services
          </h2>
          <p className="text-xs text-[#64748B]">
            {services.filter((s) => s.active).length} of {services.length} visible to patients
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((svc) => {
            const doctor = getDoctorById(svc.doctorId);
            return (
              <article
                key={svc.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-colors ${
                  svc.active
                    ? 'border-[#E3E6F0] bg-white'
                    : 'border-[#E3E6F0] bg-[#F8FAFC] opacity-80'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#0F172A]">{svc.name}</h3>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {svc.category}
                        <span aria-hidden="true"> · </span>
                        {doctor?.name ?? 'Assigned Specialist'}
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{svc.durationMinutes} min</span>
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                      {formatCurrency(svc.price)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#475569]">{svc.description}</p>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#EEF0F7] pt-3.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={svc.active}
                    onClick={() => toggleServiceActive(svc.id)}
                    className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#0F172A]"
                  >
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                        svc.active ? 'bg-[#3730A3]' : 'bg-[#CBD5E1]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          svc.active ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </span>
                    <span className={svc.active ? 'text-[#3730A3]' : 'text-[#64748B]'}>
                      {svc.active ? 'Active' : 'Paused'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditService(svc)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Blocked Days Off */}
      <section
        aria-labelledby="blocked-days-heading"
        className="rounded-2xl border border-[#E3E6F0] bg-white p-5 sm:p-6"
      >
        <div className="mb-5 flex items-start gap-3">
          <CalendarOff className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
          <div>
            <h2 id="blocked-days-heading" className="text-base font-semibold text-[#0F172A]">
              Blocked days off
            </h2>
            <p className="mt-0.5 text-sm text-[#475569]">
              Closed dates are automatically disabled in the public booking calendar. Sundays are
              closed by default.
            </p>
          </div>
        </div>

        <form onSubmit={handleBlockDay} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="blockDate" className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Date
            </label>
            <input
              id="blockDate"
              type="date"
              min={todayKey}
              value={blockDate}
              onChange={(e) => {
                setBlockDate(e.target.value);
                setBlockError('');
              }}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#3730A3]"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="blockReason"
              className="mb-1 block text-xs font-semibold text-[#0F172A]"
            >
              Reason <span className="font-normal text-[#64748B]">(optional)</span>
            </label>
            <input
              id="blockReason"
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="e.g., Public holiday or staff training"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#3730A3]"
            />
          </div>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              className="min-h-[38px] w-full rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B]"
            >
              Block Date
            </button>
          </div>
        </form>

        {blockError && (
          <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
            {blockError}
          </p>
        )}

        <div className="mt-6 border-t border-[#EEF0F7] pt-4">
          {blockedDays.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              No extra closed dates scheduled. Regular Monday–Saturday hours apply.
            </p>
          ) : (
            <ul className="divide-y divide-[#EEF0F7]">
              {blockedDays.map((day) => (
                <li
                  key={day.date}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                      {formatReadableDate(day.date)}
                    </span>
                    <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#475569]">{day.reason}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBlockedDay(day.date)}
                    aria-label={`Unblock ${formatReadableDate(day.date)}`}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E3E6F0] px-2.5 py-1 text-xs font-medium text-[#475569] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Reopen
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Edit / Add Service Modal */}
      <AccessibleModal
        open={Boolean(editingService)}
        title={editingService?.id ? 'Edit service' : 'Add new service'}
        subtitle="Changes immediately update the public booking screen."
        onClose={() => setEditingService(null)}
      >
        {editingService && (
          <form onSubmit={handleSaveService} className="space-y-4">
            <div>
              <label htmlFor="svcName" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Service name
              </label>
              <input
                id="svcName"
                type="text"
                value={editingService.name}
                onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                placeholder="e.g., Pediatric Wellness Visit"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="svcCategory"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Category
                </label>
                <select
                  id="svcCategory"
                  value={editingService.category}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      category: e.target.value as ServiceCategory,
                    })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="svcDoctor"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Assigned specialist
                </label>
                <select
                  id="svcDoctor"
                  value={editingService.doctorId}
                  onChange={(e) =>
                    setEditingService({ ...editingService, doctorId: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="svcDuration"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Duration (min)
                </label>
                <input
                  id="svcDuration"
                  type="number"
                  min={10}
                  max={180}
                  step={5}
                  value={editingService.durationMinutes}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      durationMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#3730A3]"
                />
              </div>

              <div>
                <label
                  htmlFor="svcPrice"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Price (USD)
                </label>
                <input
                  id="svcPrice"
                  type="number"
                  min={0}
                  step={5}
                  value={editingService.price}
                  onChange={(e) =>
                    setEditingService({ ...editingService, price: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#3730A3]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="svcDesc" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Description
              </label>
              <textarea
                id="svcDesc"
                rows={3}
                value={editingService.description}
                onChange={(e) =>
                  setEditingService({ ...editingService, description: e.target.value })
                }
                placeholder="Briefly describe what this appointment includes."
                className="w-full resize-none rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#3730A3]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-[#EEF0F7] pt-4">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#312E81]"
              >
                Save Service
              </button>
            </div>
          </form>
        )}
      </AccessibleModal>
    </div>
  );
}

import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BlockedDay } from '../types/clinic';
import {
  addDays,
  formatReadableDate,
  getCalendarMatrix,
  getTodayKey,
  isWeekend,
  parseDateKey,
} from '../utils/dateUtils';

interface CalendarPickerProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  blockedDays: BlockedDay[];
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function CalendarPicker({ selectedDate, onSelectDate, blockedDays }: CalendarPickerProps) {
  const [initialYear, initialMonth] = (selectedDate || getTodayKey()).split('-').map(Number);
  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth - 1);
  const gridRef = useRef<HTMLDivElement>(null);

  const todayKey = getTodayKey();

  const blockedMap = useMemo(() => {
    const map = new Map<string, string>();
    blockedDays.forEach((d) => map.set(d.date, d.reason));
    return map;
  }, [blockedDays]);

  const cells = useMemo(() => getCalendarMatrix(viewYear, viewMonth), [viewYear, viewMonth]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'long',
      year: 'numeric',
    }).format(new Date(Date.UTC(viewYear, viewMonth, 15)));
  }, [viewYear, viewMonth]);

  const isDateDisabled = (dateKey: string) => {
    if (dateKey < todayKey) return true;
    if (isWeekend(dateKey)) return true;
    if (blockedMap.has(dateKey)) return true;
    return false;
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleDayKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, dateKey: string) => {
    let targetKey: string | null = null;
    if (event.key === 'ArrowRight') targetKey = addDays(dateKey, 1);
    else if (event.key === 'ArrowLeft') targetKey = addDays(dateKey, -1);
    else if (event.key === 'ArrowDown') targetKey = addDays(dateKey, 7);
    else if (event.key === 'ArrowUp') targetKey = addDays(dateKey, -7);
    else if (event.key === 'Home') {
      const dow = parseDateKey(dateKey).getDay();
      targetKey = addDays(dateKey, -dow);
    } else if (event.key === 'End') {
      const dow = parseDateKey(dateKey).getDay();
      targetKey = addDays(dateKey, 6 - dow);
    }

    if (!targetKey) return;
    event.preventDefault();

    const targetDate = parseDateKey(targetKey);
    if (targetDate.getMonth() !== viewMonth || targetDate.getFullYear() !== viewYear) {
      setViewYear(targetDate.getFullYear());
      setViewMonth(targetDate.getMonth());
    }

    window.setTimeout(() => {
      const btn = gridRef.current?.querySelector<HTMLButtonElement>(
        `[data-date="${targetKey}"]`
      );
      btn?.focus();
    }, 0);
  };

  const [todayYear, todayMonth] = todayKey.split('-').map(Number);
  const canGoPrev =
    viewYear > todayYear || (viewYear === todayYear && viewMonth > todayMonth - 1);

  return (
    <div className="rounded-xl border border-[#E3E6F0] bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#0F172A]">{monthLabel}</h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E3E6F0] text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E3E6F0] text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mb-1.5 grid grid-cols-7 text-center">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1 text-[11px] font-medium text-[#64748B]">
            {day}
          </div>
        ))}
      </div>

      <div ref={gridRef} role="grid" aria-label={`Calendar for ${monthLabel}`} className="grid grid-cols-7 gap-1">
        {cells.map((dateKey, idx) => {
          if (!dateKey) {
            return <div key={`empty-${idx}`} className="h-9 sm:h-10" aria-hidden="true" />;
          }

          const dayNum = Number(dateKey.split('-')[2]);
          const blockedReason = blockedMap.get(dateKey);
          const sunday = isWeekend(dateKey);
          const past = dateKey < todayKey;
          const disabled = isDateDisabled(dateKey);
          const isSelected = dateKey === selectedDate;
          const isToday = dateKey === todayKey;

          let ariaLabel = formatReadableDate(dateKey);
          if (blockedReason) ariaLabel += `, closed: ${blockedReason}`;
          else if (sunday) ariaLabel += ', closed Sunday';
          else if (past) ariaLabel += ', past date';
          else if (isSelected) ariaLabel += ', selected';

          return (
            <button
              key={dateKey}
              type="button"
              data-date={dateKey}
              disabled={disabled}
              aria-label={ariaLabel}
              aria-pressed={isSelected}
              title={blockedReason ? `Closed: ${blockedReason}` : sunday ? 'Closed on Sundays' : undefined}
              onClick={() => onSelectDate(dateKey)}
              onKeyDown={(e) => handleDayKeyDown(e, dateKey)}
              className={`relative flex h-9 w-full items-center justify-center rounded-lg font-mono text-xs tabular-nums transition-colors sm:h-10 ${
                isSelected
                  ? 'bg-[#3730A3] font-semibold text-white'
                  : blockedReason
                    ? 'cursor-not-allowed bg-[#FEF2F2] text-[#B91C1C] line-through'
                    : disabled
                      ? 'cursor-not-allowed text-[#CBD5E1]'
                      : 'text-[#0F172A] hover:bg-[#EEF2FF] hover:text-[#3730A3]'
              } ${isToday && !isSelected ? 'border border-[#3730A3]/45 font-semibold' : 'border border-transparent'}`}
            >
              {dayNum}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#EEF0F7] pt-2.5 text-[11px] text-[#64748B]">
        <span>Selected</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#B91C1C]">Strikethrough = blocked day off</span>
        <span aria-hidden="true">·</span>
        <span>Use arrow keys to navigate</span>
      </div>
    </div>
  );
}
